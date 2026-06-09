import { ToeicWord } from "../entities/ToeicWord";

export function calculateNextReview(word: ToeicWord, userLevel: 1 | 2 | 3 | 4): ToeicWord {
  const now = Date.now();
  let nextReviewDate = now;
  let interval = word.interval;
  let repetition = word.repetition;
  let easeFactor = word.easeFactor;

  // Level 1: Forgot
  // Level 2: Hard
  // Level 3: Good
  // Level 4: Easy

  if (userLevel === 1) {
    repetition = 0;
    interval = 10 / (24 * 60); // 10 minutes in days
    nextReviewDate = now + 10 * 60 * 1000;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (userLevel === 2) {
    repetition = repetition === 0 ? 1 : repetition;
    interval = 0.5; // 12 hours in days
    nextReviewDate = now + 12 * 60 * 60 * 1000;
    easeFactor = Math.max(1.3, easeFactor - 0.15);
  } else if (userLevel === 3) {
    repetition += 1;
    interval = 1; // 1 day
    nextReviewDate = now + 24 * 60 * 60 * 1000;
    // easeFactor remains mostly the same, slight bump maybe, but SM-2 usually bumps on 4.
  } else if (userLevel === 4) {
    repetition += 1;
    interval = Math.min(3, Math.max(2, interval * easeFactor)); // Max 3 days
    nextReviewDate = now + interval * 24 * 60 * 60 * 1000;
    easeFactor += 0.15;
  }

  return {
    ...word,
    level: userLevel,
    repetition,
    interval,
    easeFactor,
    nextReviewDate,
  };
}
