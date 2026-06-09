"use client";

import { useState } from "react";
import { ToeicWord } from "@/core/entities/ToeicWord";

interface FlashcardProps {
  word: ToeicWord;
}

export function Flashcard({ word }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="relative w-full max-w-md aspect-[3/4] cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(true)}
    >
      <div 
        className={`w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front side */}
        <div 
          className="absolute inset-0 backface-hidden w-full h-full bg-card border border-border rounded-xl shadow-lg flex flex-col items-center justify-center p-8 text-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <h2 className="text-4xl font-bold mb-4 tracking-tight">{word.word}</h2>
          <p className="text-xl text-gray-400 italic">{word.pronunciation}</p>
          <span className="mt-4 px-3 py-1 rounded-full bg-border text-sm text-gray-300">
            {word.type}
          </span>
          <p className="mt-6 text-xl font-medium text-foreground">{word.meaning}</p>
          <div className="absolute bottom-6 text-sm text-gray-500 animate-pulse">
            Click to reveal
          </div>
        </div>

        {/* Back side */}
        <div 
          className="absolute inset-0 backface-hidden w-full h-full bg-card border border-neon-purple/50 rounded-xl shadow-[0_0_20px_rgba(157,0,255,0.1)] flex flex-col p-8 rotate-y-180"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="flex-1 overflow-y-auto">
            <h2 className="text-3xl font-bold mb-2 text-neon-purple">{word.word}</h2>
            
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-1">Meaning</h3>
                <p className="text-lg">{word.meaning}</p>
              </div>
              
              <div>
                <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-1">Example</h3>
                <p className="text-lg italic text-gray-300 border-l-2 border-neon-purple pl-4 py-1">
                  "{word.example}"
                </p>
              </div>

              {word.synonyms.length > 0 && (
                <div className="mt-8 pt-4 border-t border-border">
                  <h3 className="text-xs uppercase tracking-wider text-gray-600 mb-2">Synonyms</h3>
                  <div className="flex flex-wrap gap-2">
                    {word.synonyms.map(syn => (
                      <span key={syn} className="text-xs px-2 py-1 bg-background text-gray-400 rounded">
                        {syn}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
