import { ToeicWord } from "../entities/ToeicWord";

export function getTodayReviews(words: ToeicWord[]): ToeicWord[] {
  const now = Date.now();
  return words.filter((word) => word.nextReviewDate <= now);
}

export function getWordsByTopic(words: ToeicWord[], topicId: string): ToeicWord[] {
  if (!topicId || topicId === "all") return words;
  return words.filter((word) => word.topicId === topicId);
}

export function getWordsByLevel(words: ToeicWord[], level: number): ToeicWord[] {
  if (!level || level === 0) return words;
  return words.filter((word) => word.level === level);
}

export function calculateProgress(words: ToeicWord[]): number {
  if (words.length === 0) return 0;
  const learnedWords = words.filter((word) => word.repetition > 0);
  return Math.round((learnedWords.length / words.length) * 100);
}
