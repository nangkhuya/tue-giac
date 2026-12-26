import { JournalEntry, QuizAttempt, StudyLevel, UserProgress } from "../types/dharma";

const STORAGE_KEY = "tue-giac-progress-v1";

export const DEFAULT_PROGRESS: UserProgress = {
  selectedLevel: "beginner",
  completedSuttaIds: [],
  savedTermIds: ["citta", "sati"],
  flashcardMasteredIds: [],
  journalEntries: [],
  quizAttempts: [],
  fontSize: "normal",
  themeMode: "light",
};

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const level: StudyLevel =
      parsed.selectedLevel === "intermediate" || parsed.selectedLevel === "advanced"
        ? parsed.selectedLevel
        : "beginner";

    return {
      selectedLevel: level,
      completedSuttaIds: Array.isArray(parsed.completedSuttaIds)
        ? parsed.completedSuttaIds.filter((x): x is string => typeof x === "string")
        : [],
      savedTermIds: Array.isArray(parsed.savedTermIds)
        ? parsed.savedTermIds.filter((x): x is string => typeof x === "string")
        : [],
      flashcardMasteredIds: Array.isArray(parsed.flashcardMasteredIds)
        ? parsed.flashcardMasteredIds.filter((x): x is string => typeof x === "string")
        : [],
      journalEntries: Array.isArray(parsed.journalEntries)
        ? parsed.journalEntries.filter(isValidJournalEntry)
        : [],
      quizAttempts: Array.isArray(parsed.quizAttempts)
        ? parsed.quizAttempts.filter(isValidQuizAttempt)
        : [],
      fontSize: parsed.fontSize === "large" ? "large" : "normal",
      themeMode: parsed.themeMode === "dark" ? "dark" : "light",
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage quota or privacy mode fallback silently ignored
  }
}

function isValidJournalEntry(val: unknown): val is JournalEntry {
  if (!val || typeof val !== "object") return false;
  const e = val as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.date === "string" &&
    typeof e.title === "string" &&
    typeof e.content === "string"
  );
}

function isValidQuizAttempt(val: unknown): val is QuizAttempt {
  if (!val || typeof val !== "object") return false;
  const q = val as Record<string, unknown>;
  return (
    typeof q.id === "string" &&
    typeof q.date === "string" &&
    typeof q.correctCount === "number" &&
    typeof q.totalCount === "number"
  );
}

export function formatViDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatViTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function exportProgressJson(progress: UserProgress): void {
  const blob = new Blob([JSON.stringify(progress, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tue-giac-so-tay-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
