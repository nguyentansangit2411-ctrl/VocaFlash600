export interface ToeicWord {
  id: string;
  word: string;
  type: string;
  pronunciation: string;
  meaning: string;
  example: string;
  synonyms: string[]; // Read-only reference for TOEIC paraphrasing
  topicId: string;
  repetition: number;
  interval: number;
  easeFactor: number;
  nextReviewDate: number; // timestamp in milliseconds
  level: 1 | 2 | 3 | 4; // 1: Forgot, 2: Hard, 3: Good, 4: Easy
}
