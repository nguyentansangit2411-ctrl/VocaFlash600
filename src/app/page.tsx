"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LocalStorageWordRepository } from "@/infrastructure/localStorageWordRepository";
import { getTodayReviews } from "@/core/use-cases/word-filters";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { LevelChart } from "@/components/ui/LevelChart";
import { Button } from "@/components/ui/Button";

export default function Dashboard() {
  const [progress, setProgress] = useState(0);
  const [learnedCount, setLearnedCount] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [levels, setLevels] = useState({ level1: 0, level2: 0, level3: 0, level4: 0 });
  const [repo, setRepo] = useState<LocalStorageWordRepository | null>(null);

  useEffect(() => {
    const repository = new LocalStorageWordRepository();
    setRepo(repository);
    const words = repository.getAllWords();
    
    const learned = words.filter(w => w.repetition > 0).length;
    setLearnedCount(learned);
    setProgress(Math.round((learned / 600) * 100)); // Out of 600 words
    
    setReviewsCount(getTodayReviews(words).length);
    
    const lvl1 = words.filter(w => w.repetition > 0 && w.level === 1).length;
    const lvl2 = words.filter(w => w.repetition > 0 && w.level === 2).length;
    const lvl3 = words.filter(w => w.repetition > 0 && w.level === 3).length;
    const lvl4 = words.filter(w => w.repetition > 0 && w.level === 4).length;
    
    setLevels({ level1: lvl1, level2: lvl2, level3: lvl3, level4: lvl4 });
  }, []);

  const handleExport = () => {
    if (repo) repo.exportProgress();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && repo) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const json = event.target?.result as string;
        if (json) {
          if (repo.importProgress(json)) {
            alert("Progress imported successfully!");
            window.location.reload();
          } else {
            alert("Failed to import progress.");
          }
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 flex flex-col items-center max-w-5xl">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8 text-center">
        Master <span className="text-neon-purple">TOEIC 600</span>
      </h1>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Chart 1: Progress Ring out of 600 */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg flex flex-col items-center justify-center">
          <h3 className="text-xl font-bold mb-6">Total Mastery</h3>
          <ProgressRing progress={progress} size={160} strokeWidth={10} />
          <p className="mt-4 text-gray-400 font-medium">{learnedCount} / 600 words learned</p>
        </div>

        {/* Chart 2: Level Distribution */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg flex flex-col items-center justify-center">
          <LevelChart levels={levels} />
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 w-full shadow-lg mb-12">
        <h3 className="text-2xl font-bold mb-6 text-center">Review Modes</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col items-center p-6 border border-border rounded-xl bg-background/50 hover:border-neon-purple transition-colors">
            <h4 className="text-xl font-bold mb-2">Daily Due</h4>
            <p className="text-sm text-gray-400 mb-6 text-center">
              {reviewsCount} words need your attention today based on spaced repetition.
            </p>
            <Link href="/review" className="w-full mt-auto">
              <Button className="w-full font-bold">Review Due</Button>
            </Link>
          </div>

          <div className="flex flex-col items-center p-6 border border-border rounded-xl bg-background/50 hover:border-neon-purple transition-colors">
            <h4 className="text-xl font-bold mb-2">Random</h4>
            <p className="text-sm text-gray-400 mb-6 text-center">
              Review randomly among all the {learnedCount} words you've learned so far.
            </p>
            <Link href="/review?mode=random" className="w-full mt-auto">
              <Button variant="secondary" className="w-full font-bold">Review Randomly</Button>
            </Link>
          </div>

          <div className="flex flex-col items-center p-6 border border-border rounded-xl bg-background/50 hover:border-neon-purple transition-colors">
            <h4 className="text-xl font-bold mb-2">By Level</h4>
            <p className="text-sm text-gray-400 mb-6 text-center">
              Focus on specific difficulty levels to strengthen your weak points.
            </p>
            <div className="w-full grid grid-cols-2 gap-2 mt-auto">
              <Link href="/review?mode=level&level=1" className="w-full">
                <Button variant="outline" className="w-full text-xs" disabled={levels.level1 === 0}>Level 1</Button>
              </Link>
              <Link href="/review?mode=level&level=2" className="w-full">
                <Button variant="outline" className="w-full text-xs" disabled={levels.level2 === 0}>Level 2</Button>
              </Link>
              <Link href="/review?mode=level&level=3" className="w-full">
                <Button variant="outline" className="w-full text-xs" disabled={levels.level3 === 0}>Level 3</Button>
              </Link>
              <Link href="/review?mode=level&level=4" className="w-full">
                <Button variant="outline" className="w-full text-xs" disabled={levels.level4 === 0}>Level 4</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-start">
          <h3 className="text-xl font-bold mb-2">Learn & Review by Topic</h3>
          <p className="text-gray-400 mb-6 flex-1 text-sm sm:text-base">
            Browse through topics to learn new words or review specific vocabulary sets.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <Link href="/explore?mode=learn" className="flex-1 w-full">
              <Button className="w-full font-bold">Learn New Words</Button>
            </Link>
            <Link href="/explore?mode=review" className="flex-1 w-full">
              <Button variant="outline" className="w-full">Review by Topic</Button>
            </Link>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 flex flex-col items-start">
          <h3 className="text-xl font-bold mb-2">Data Sync</h3>
          <p className="text-gray-400 mb-6 flex-1 text-sm sm:text-base">
            Export your learning progress to a JSON file, or import an existing file.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <Button variant="secondary" className="flex-1 w-full" onClick={handleExport}>
              Export
            </Button>
            <label className="flex-1 w-full cursor-pointer">
              <Button variant="secondary" className="w-full pointer-events-none">
                Import
              </Button>
              <input 
                type="file" 
                accept=".json" 
                className="hidden" 
                onChange={handleImport} 
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
