"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { LocalStorageWordRepository } from "@/infrastructure/localStorageWordRepository";
import { ToeicWord } from "@/core/entities/ToeicWord";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";

function ExploreContent() {
  const [words, setWords] = useState<ToeicWord[]>([]);
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "learn";

  useEffect(() => {
    const repository = new LocalStorageWordRepository();
    setWords(repository.getAllWords());
  }, []);

  const topicsData = useMemo(() => {
    const data: Record<string, { total: number; learned: number }> = {};
    for (const word of words) {
      if (!data[word.topicId]) {
        data[word.topicId] = { total: 0, learned: 0 };
      }
      data[word.topicId].total += 1;
      if (word.repetition > 0) {
        data[word.topicId].learned += 1;
      }
    }
    return Object.entries(data).sort((a, b) => a[0].localeCompare(b[0])).map(([id, stats]) => ({
      id,
      ...stats
    }));
  }, [words]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {mode === "review" ? "Review Vocabulary by Topic" : "Learn New Words by Topic"}
          </h1>
          <p className="text-gray-400 mt-1 text-sm sm:text-base">
            {mode === "review" ? "Select a topic to start reviewing its words." : "Select an unlocked topic to learn new words."}
          </p>
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <Link href="/explore?mode=learn" className="flex-1 sm:flex-none">
            <Button variant={mode === "learn" ? "primary" : "outline"} size="sm" className="w-full">Learn Mode</Button>
          </Link>
          <Link href="/explore?mode=review" className="flex-1 sm:flex-none">
            <Button variant={mode === "review" ? "primary" : "outline"} size="sm" className="w-full">Review Mode</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topicsData.map((topic) => {
          const progress = topic.total > 0 ? Math.round((topic.learned / topic.total) * 100) : 0;
          const isLocked = mode === "learn" && progress === 100;
          const href = mode === "review" ? `/review?topic=${topic.id}` : `/explore/${topic.id}`;
          
          const CardContent = (
            <div className={`bg-card border rounded-xl p-6 transition-all flex flex-col h-full relative overflow-hidden ${
              isLocked 
                ? "border-border/50 opacity-60 grayscale-[0.5] cursor-not-allowed" 
                : "border-border hover:border-neon-purple hover:shadow-[0_0_15px_rgba(157,0,255,0.2)] cursor-pointer group"
            }`}>
              
              {isLocked && (
                <div className="absolute inset-0 z-10 bg-background/40 backdrop-blur-[1px] flex items-center justify-center">
                  <svg className="w-16 h-16 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              <div className="flex justify-between items-center mb-4 relative z-0">
                <h2 className={`text-2xl font-bold transition-colors ${!isLocked && "group-hover:text-neon-purple"}`}>
                  Topic {topic.id}
                </h2>
                <span className="text-sm px-2 py-1 bg-border text-gray-300 rounded-md">
                  {topic.total} Words
                </span>
              </div>
              
              <div className="mt-auto relative z-0">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Progress</span>
                  <span className={`font-medium ${progress === 100 ? "text-green-400" : "text-neon-purple"}`}>{progress}%</span>
                </div>
                <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ease-out ${progress === 100 ? "bg-green-500" : "bg-neon-purple"}`} 
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          );

          if (isLocked) {
            return <div key={topic.id}>{CardContent}</div>;
          }

          return (
            <Link key={topic.id} href={href}>
              {CardContent}
            </Link>
          );
        })}
      </div>

      {topicsData.length === 0 && (
        <div className="py-20 text-center text-gray-500">
          No topics found in the repository.
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20 text-gray-500">Loading...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
