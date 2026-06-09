"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { LocalStorageWordRepository } from "@/infrastructure/localStorageWordRepository";
import { ToeicWord } from "@/core/entities/ToeicWord";
import { Flashcard } from "@/components/ui/Flashcard";
import { Button } from "@/components/ui/Button";

export default function TopicDetailsPage() {
  const params = useParams();
  const topicId = params.topicId as string;
  const [words, setWords] = useState<ToeicWord[]>([]);

  useEffect(() => {
    const repository = new LocalStorageWordRepository();
    const allWords = repository.getAllWords();
    setWords(allWords.filter(w => w.topicId === topicId));
  }, [topicId]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Link href="/explore" className="hover:text-neon-purple transition-colors">
              Explore
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">Topic {topicId}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Words in Topic {topicId}</h1>
          <p className="text-gray-400 mt-1">Total {words.length} words.</p>
        </div>
        <div className="flex gap-4">
          <Link href={`/learn?topic=${topicId}`}>
            <Button size="lg" className="w-full md:w-auto px-8 font-bold">
              Start Learning
            </Button>
          </Link>
          <Link href={`/review?topic=${topicId}`}>
            <Button size="lg" variant="secondary" className="w-full md:w-auto px-8 font-bold">
              Review Topic
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {words.map((word) => (
          <div key={word.id} className="flex justify-center">
            <div className="w-full max-w-[300px]">
              <Flashcard word={word} />
            </div>
          </div>
        ))}
      </div>

      {words.length === 0 && (
        <div className="py-20 text-center text-gray-500 flex flex-col items-center">
          <p className="mb-4">No words found for this topic.</p>
          <Link href="/explore">
            <Button variant="outline">Go Back</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
