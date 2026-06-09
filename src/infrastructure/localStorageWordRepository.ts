import { ToeicWord } from "../core/entities/ToeicWord";
import initialWords from "../data/words.json";

const STORAGE_KEY = "learnvocab_words";

export class LocalStorageWordRepository {
  private getStorage(): Storage | null {
    if (typeof window !== "undefined") {
      return window.localStorage;
    }
    return null;
  }

  public getAllWords(): ToeicWord[] {
    const storage = this.getStorage();
    if (!storage) return initialWords as ToeicWord[]; // Fallback for SSR

    const data = storage.getItem(STORAGE_KEY);
    const wordsFromJson = initialWords as ToeicWord[];
    
    if (!data) {
      // First load, populate from JSON
      const initializedWords = wordsFromJson.map(w => ({
        ...w,
        nextReviewDate: w.nextReviewDate === 0 ? Date.now() : w.nextReviewDate
      }));
      this.saveAllWords(initializedWords);
      return initializedWords;
    }

    const storedWords = JSON.parse(data) as ToeicWord[];
    
    // Merge new words from JSON that are not in localStorage
    const storedWordIds = new Set(storedWords.map(w => w.id));
    let hasNewWords = false;

    const mergedWords = [...storedWords];

    for (const jsonWord of wordsFromJson) {
      if (!storedWordIds.has(jsonWord.id)) {
        mergedWords.push({
          ...jsonWord,
          nextReviewDate: jsonWord.nextReviewDate === 0 ? Date.now() : jsonWord.nextReviewDate
        });
        hasNewWords = true;
      }
    }

    if (hasNewWords) {
      this.saveAllWords(mergedWords);
    }

    return mergedWords;
  }

  public saveAllWords(words: ToeicWord[]): void {
    const storage = this.getStorage();
    if (storage) {
      storage.setItem(STORAGE_KEY, JSON.stringify(words));
    }
  }

  public updateWord(updatedWord: ToeicWord): void {
    const words = this.getAllWords();
    const index = words.findIndex((w) => w.id === updatedWord.id);
    if (index !== -1) {
      words[index] = updatedWord;
      this.saveAllWords(words);
    }
  }

  public exportProgress(): void {
    const words = this.getAllWords();
    // Only export dynamic states to keep file size small
    const progressData = words.map(({ id, repetition, interval, easeFactor, nextReviewDate, level }) => ({
      id, repetition, interval, easeFactor, nextReviewDate, level
    }));

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(progressData, null, 2));
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "learnvocab_progress.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  public importProgress(jsonData: string): boolean {
    try {
      const importedProgress = JSON.parse(jsonData);
      if (!Array.isArray(importedProgress)) return false;

      const currentWords = this.getAllWords();
      const updatedWords = currentWords.map((word) => {
        const imported = importedProgress.find((p) => p.id === word.id);
        if (imported) {
          return {
            ...word,
            repetition: imported.repetition ?? word.repetition,
            interval: imported.interval ?? word.interval,
            easeFactor: imported.easeFactor ?? word.easeFactor,
            nextReviewDate: imported.nextReviewDate ?? word.nextReviewDate,
            level: imported.level ?? word.level,
          };
        }
        return word;
      });

      this.saveAllWords(updatedWords);
      return true;
    } catch (e) {
      console.error("Failed to import progress", e);
      return false;
    }
  }
}
