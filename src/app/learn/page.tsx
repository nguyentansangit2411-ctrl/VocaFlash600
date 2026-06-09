"use client";

import { useEffect, useState, Suspense, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LocalStorageWordRepository } from "@/infrastructure/localStorageWordRepository";
import { ToeicWord } from "@/core/entities/ToeicWord";
import { Flashcard } from "@/components/ui/Flashcard";
import { Button } from "@/components/ui/Button";
import { playBingoSound, playErrorSound, speakWord } from "@/core/utils/audio";

function shuffleArray<T>(array: T[]): T[] {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

interface QuizTask {
  id: string;
  word: ToeicWord;
  type: "typing" | "mcq";
}

function LearnContent() {
  const searchParams = useSearchParams();
  const topicFilter = searchParams.get("topic");
  
  const [repo, setRepo] = useState<LocalStorageWordRepository | null>(null);
  const [allWords, setAllWords] = useState<ToeicWord[]>([]);
  
  // Learning Engine State
  const [round, setRound] = useState(1);
  const [wordQueue, setWordQueue] = useState<ToeicWord[]>([]); // For round 1
  const [testQueue, setTestQueue] = useState<QuizTask[]>([]); // For round 2+
  const [failedTasks, setFailedTasks] = useState<QuizTask[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [passedTasksCount, setPassedTasksCount] = useState<Record<string, number>>({});
  
  // Type Test State
  const [inputValue, setInputValue] = useState("");
  const [mcqOptions, setMcqOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<"none" | "correct" | "incorrect">("none");
  const [shouldAdvance, setShouldAdvance] = useState(false);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    const repository = new LocalStorageWordRepository();
    setRepo(repository);
    const words = repository.getAllWords();
    setAllWords(words);
    
    if (topicFilter) {
      const topicWords = words.filter(w => w.topicId === topicFilter && w.repetition === 0);
      setWordQueue(topicWords);
    }
  }, [topicFilter]);

  // Handle auto-speak for Round 1
  useEffect(() => {
    if (round === 1 && wordQueue.length > 0 && currentIndex < wordQueue.length) {
      const currentWord = wordQueue[currentIndex].word;
      
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
      
      speakWord(currentWord);
      timeoutsRef.current.push(setTimeout(() => speakWord(currentWord), 1500));
      timeoutsRef.current.push(setTimeout(() => speakWord(currentWord), 3000));
    }
    
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, [round, currentIndex, wordQueue]);

  // Setup options for MCQ tasks
  useEffect(() => {
    if (round > 1 && testQueue.length > 0 && currentIndex < testQueue.length) {
      const currentTask = testQueue[currentIndex];
      if (currentTask.type === "mcq") {
        const correctMeaning = currentTask.word.meaning;
        const otherMeanings = allWords
          .filter(w => w.id !== currentTask.word.id)
          .map(w => w.meaning);
        
        const shuffledOthers = shuffleArray(otherMeanings);
        const options = shuffleArray([correctMeaning, shuffledOthers[0], shuffledOthers[1]]);
        setMcqOptions(options);
      }
    }
  }, [currentIndex, testQueue, allWords, round]);

  const advanceIndex = () => {
    if (round === 1) {
      if (currentIndex + 1 >= wordQueue.length) {
        setRound(2);
        setCurrentIndex(0);
        // Build randomized test tasks
        const tasks: QuizTask[] = [];
        wordQueue.forEach(w => {
           tasks.push({ id: `${w.id}-typing`, word: w, type: "typing" });
           tasks.push({ id: `${w.id}-mcq`, word: w, type: "mcq" });
        });
        setTestQueue(shuffleArray(tasks));
      } else {
        setCurrentIndex(prev => prev + 1);
      }
    } else {
      if (currentIndex + 1 >= testQueue.length) {
        if (failedTasks.length > 0) {
          setRound(prev => prev + 1);
          setTestQueue(shuffleArray(failedTasks));
          setFailedTasks([]);
          setCurrentIndex(0);
        } else {
          setTestQueue([]); // finish screen
        }
      } else {
        setCurrentIndex(prev => prev + 1);
      }
    }
    setInputValue("");
    setFeedback("none");
  };

  useEffect(() => {
    if (shouldAdvance) {
      setShouldAdvance(false);
      advanceIndex();
    }
  }, [shouldAdvance, currentIndex, wordQueue, testQueue, round, failedTasks]);

  const handleNextRound1 = () => {
    timeoutsRef.current.forEach(clearTimeout);
    advanceIndex();
  };

  const processCorrectTask = (currentTask: QuizTask) => {
    playBingoSound();
    if (currentTask.type === "typing") {
      setTimeout(() => speakWord(currentTask.word.word), 600);
    }
    setFeedback("correct");
    
    setPassedTasksCount(prev => {
      const currentCount = prev[currentTask.word.id] || 0;
      const newCount = currentCount + 1;
      
      // If passed both tasks, mark as learned
      if (newCount === 2 && repo) {
        const updatedWord = {
          ...currentTask.word,
          level: 1 as const,
          repetition: 1,
          nextReviewDate: Date.now() + 1000 * 60 * 60 * 24
        };
        repo.updateWord(updatedWord);
        setAllWords(all => all.map(w => w.id === updatedWord.id ? updatedWord : w));
      }
      return { ...prev, [currentTask.word.id]: newCount };
    });
    
    setTimeout(() => {
      setShouldAdvance(true);
    }, 1500);
  };

  const processIncorrectTask = (currentTask: QuizTask) => {
    playErrorSound();
    setFeedback("incorrect");
    setFailedTasks(prev => [...prev, currentTask]);
    
    setTimeout(() => {
      setShouldAdvance(true);
    }, 2500);
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback !== "none") return;

    const currentTask = testQueue[currentIndex];
    const isCorrect = inputValue.trim().toLowerCase() === currentTask.word.word.toLowerCase();

    if (isCorrect) {
      processCorrectTask(currentTask);
    } else {
      processIncorrectTask(currentTask);
    }
  };

  const handleMcqSelect = (selectedMeaning: string) => {
    if (feedback !== "none") return;

    const currentTask = testQueue[currentIndex];
    const isCorrect = selectedMeaning === currentTask.word.meaning;

    if (isCorrect) {
      processCorrectTask(currentTask);
    } else {
      processIncorrectTask(currentTask);
    }
  };

  // UI Renders
  if (!topicFilter) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">No Topic Selected</h2>
        <Link href="/explore">
          <Button size="lg">Go back to Explore</Button>
        </Link>
      </div>
    );
  }

  if ((round === 1 && wordQueue.length === 0) || (round > 1 && testQueue.length === 0)) {
    return (
      <div className="container mx-auto px-4 py-20 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
          <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Topic Mastered!</h2>
        <p className="text-xl text-gray-400 mb-8">You have successfully learned all words in Topic {topicFilter}.</p>
        <Link href="/explore">
          <Button size="lg">Learn Next Topic</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col items-center max-w-2xl">
      <div className="w-full flex flex-wrap justify-between items-center gap-4 mb-6 sm:mb-8">
        <Link href="/explore" className="text-gray-400 hover:text-foreground flex items-center gap-1 sm:gap-2 transition-colors text-sm sm:text-base">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="hidden sm:inline">Back</span>
        </Link>
        <div className="flex flex-col items-center">
          <div className="text-xs sm:text-sm font-bold text-neon-purple tracking-widest uppercase text-center">
            Topic {topicFilter}
          </div>
          <div className="text-[10px] sm:text-xs text-gray-500 mt-1">
            Round {round} {round === 1 ? "(Learning)" : "(Testing)"}
          </div>
        </div>
        <div className="text-xs sm:text-sm font-medium bg-card px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-border">
          {currentIndex + 1} <span className="text-gray-500">/ {round === 1 ? wordQueue.length : testQueue.length}</span>
        </div>
      </div>

      <div className="w-full flex flex-col items-center flex-1 min-h-[400px]">
        {round === 1 ? (
          <div className="w-full flex flex-col items-center gap-6 sm:gap-8">
            <Flashcard word={wordQueue[currentIndex]} />
            <Button size="lg" className="w-full max-w-md px-12" onClick={handleNextRound1}>
              Next Word
            </Button>
          </div>
        ) : testQueue[currentIndex].type === "typing" ? (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl w-full max-w-md text-center">
            <p className="text-xs sm:text-sm text-gray-400 mb-2 uppercase tracking-widest">Type the English word</p>
            <h3 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">{testQueue[currentIndex].word.meaning}</h3>
            <p className="text-xs sm:text-sm text-neon-purple mb-6 sm:mb-8 bg-neon-purple/10 inline-block px-3 py-1 rounded-full border border-neon-purple/20">({testQueue[currentIndex].word.type})</p>
            
            <form onSubmit={handleTypingSubmit} className="flex flex-col gap-4">
              <input
                type="text"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={feedback !== "none"}
                className={`w-full bg-background border ${feedback === "incorrect" ? "border-red-500" : feedback === "correct" ? "border-green-500" : "border-border focus:border-neon-purple"} rounded-xl px-4 py-3 text-base sm:text-lg text-center outline-none transition-colors`}
                placeholder="Type here..."
              />
              <Button type="submit" disabled={!inputValue.trim() || feedback !== "none"}>
                Check
              </Button>
            </form>

            {feedback === "incorrect" && (
              <div className="mt-6 flex flex-col items-center gap-2">
                <p className="text-red-400 font-medium">Incorrect!</p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-base sm:text-lg bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
                  <span className="line-through text-gray-500">{inputValue}</span>
                  <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                  <span className="font-bold text-green-400 tracking-wider break-all">{testQueue[currentIndex].word.word}</span>
                </div>
              </div>
            )}
            {feedback === "correct" && (
              <p className="mt-4 text-green-400 font-bold text-xl animate-pulse">BINGO!</p>
            )}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl w-full max-w-md text-center">
            <p className="text-xs sm:text-sm text-gray-400 mb-2 uppercase tracking-widest">Select the correct meaning</p>
            
            <div className="flex flex-col items-center justify-center gap-2 mb-6 sm:mb-8 relative">
              <div className="flex items-center gap-3 sm:gap-4">
                <h3 className="text-2xl sm:text-3xl font-bold text-foreground tracking-wider break-all">{testQueue[currentIndex].word.word}</h3>
                <button 
                  onClick={() => speakWord(testQueue[currentIndex].word.word)}
                  className="p-2 shrink-0 rounded-full bg-background border border-border hover:text-neon-purple hover:border-neon-purple transition-colors"
                  title="Listen"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-neon-purple mt-2 bg-neon-purple/10 inline-block px-3 py-1 rounded-full border border-neon-purple/20">({testQueue[currentIndex].word.type})</p>
            </div>
            
            <div className="flex flex-col gap-3">
              {mcqOptions.map((option, idx) => {
                let btnStyle = "border-border hover:border-neon-purple";
                if (feedback === "correct" && option === testQueue[currentIndex].word.meaning) {
                  btnStyle = "bg-green-500/20 border-green-500 text-green-400";
                } else if (feedback === "incorrect" && option === testQueue[currentIndex].word.meaning) {
                  btnStyle = "bg-green-500/20 border-green-500 text-green-400";
                }
                
                return (
                  <button
                    key={idx}
                    onClick={() => handleMcqSelect(option)}
                    disabled={feedback !== "none"}
                    className={`p-4 rounded-xl border bg-background text-left transition-all ${btnStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {feedback === "incorrect" && (
              <p className="mt-4 text-red-400 font-medium animate-pulse">Incorrect!</p>
            )}
            {feedback === "correct" && (
              <p className="mt-4 text-green-400 font-bold text-xl animate-pulse">BINGO!</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]">Loading...</div>}>
      <LearnContent />
    </Suspense>
  );
}
