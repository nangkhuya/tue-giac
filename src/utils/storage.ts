import {
  CustomFlashcard,
  GlossaryTerm,
  GuideSession,
  JournalEntry,
  LessonMarginNote,
  MoodLog,
  QuizAttempt,
  ReadingPreferences,
  ReadingResume,
  StudyLevel,
  ThemeMode,
  UserProgress,
} from "../types/dharma";

const STORAGE_KEY = "tue-giac-progress-v1";

export const DEFAULT_READING_PREFS: ReadingPreferences = {
  fontFamily: "serif",
  lineHeight: "relaxed",
  maxWidth: "medium",
  autoSepiaEvening: false,
  accentColor: "forest",
  autoSystemDark: false,
};

export const DEFAULT_PROGRESS: UserProgress = {
  selectedLevel: "beginner",
  completedSuttaIds: [],
  savedTermIds: ["citta", "sati"],
  flashcardMasteredIds: [],
  lessonNotes: {},
  journalEntries: [],
  quizAttempts: [],
  customCards: [],
  guideSessions: [],
  moodLogs: [],
  lastReading: null,
  readingPrefs: DEFAULT_READING_PREFS,
  favoritePodcastIds: [],
  customTerms: [],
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

    const safeTheme: ThemeMode =
      parsed.themeMode === "dark"
        ? "dark"
        : parsed.themeMode === "fresh"
        ? "fresh"
        : "light";

    const safeLessonNotes: Record<string, LessonMarginNote> = {};
    if (parsed.lessonNotes && typeof parsed.lessonNotes === "object") {
      Object.entries(parsed.lessonNotes).forEach(([lessonId, val]) => {
        if (val && typeof val === "object") {
          const v = val as Partial<LessonMarginNote>;
          safeLessonNotes[lessonId] = {
            highlights: Array.isArray(v.highlights)
              ? v.highlights.filter((x): x is string => typeof x === "string")
              : [],
            notes:
              v.notes && typeof v.notes === "object"
                ? (v.notes as Record<string, string>)
                : {},
          };
        }
      });
    }

    const safeCustomCards: CustomFlashcard[] = Array.isArray(parsed.customCards)
      ? parsed.customCards.filter(
          (c): c is CustomFlashcard =>
            Boolean(c && typeof c === "object" && typeof c.id === "string" && typeof c.front === "string" && typeof c.back === "string")
        )
      : [];

    let legacyGuideTags: Record<string, string> = {};
    try {
      const rawTags = window.localStorage.getItem("tue-giac-guide-tags-v1");
      if (rawTags) {
        const parsedTags = JSON.parse(rawTags) as unknown;
        if (parsedTags && typeof parsedTags === "object") {
          legacyGuideTags = parsedTags as Record<string, string>;
        }
      }
    } catch {
      // Ignore legacy tag migration read errors
    }

    const safeGuideSessions: GuideSession[] = Array.isArray(parsed.guideSessions)
      ? parsed.guideSessions
          .filter(
            (s): s is GuideSession =>
              Boolean(
                s &&
                  typeof s === "object" &&
                  typeof s.id === "string" &&
                  Array.isArray(s.messages)
              )
          )
          .map((s) => {
            const tag =
              typeof s.tag === "string" && s.tag.trim()
                ? s.tag.trim().slice(0, 60)
                : typeof legacyGuideTags[s.id] === "string" &&
                  legacyGuideTags[s.id].trim()
                ? legacyGuideTags[s.id].trim().slice(0, 60)
                : undefined;
            return tag ? { ...s, tag } : s;
          })
      : [];

    const safeMoodLogs: MoodLog[] = Array.isArray(parsed.moodLogs)
      ? parsed.moodLogs.filter(
          (m): m is MoodLog =>
            Boolean(
              m &&
                typeof m === "object" &&
                typeof m.dateKey === "string" &&
                (m.mood === "peaceful" ||
                  m.mood === "stressed" ||
                  m.mood === "grateful" ||
                  m.mood === "reflective")
            )
        )
      : [];

    const rp = parsed.readingPrefs as Partial<ReadingPreferences> | undefined;
    const safeReadingPrefs: ReadingPreferences = {
      fontFamily: rp?.fontFamily === "sans" ? "sans" : "serif",
      lineHeight:
        rp?.lineHeight === "snug" || rp?.lineHeight === "spacious"
          ? rp.lineHeight
          : "relaxed",
      maxWidth:
        rp?.maxWidth === "narrow" || rp?.maxWidth === "wide"
          ? rp.maxWidth
          : "medium",
      autoSepiaEvening: Boolean(rp?.autoSepiaEvening),
      accentColor:
        rp?.accentColor === "bronze" || rp?.accentColor === "ink"
          ? rp.accentColor
          : "forest",
      autoSystemDark: Boolean(rp?.autoSystemDark),
    };

    const lr = parsed.lastReading as Partial<ReadingResume> | null | undefined;
    const safeLastReading: ReadingResume | null =
      lr && typeof lr.lessonId === "string" && typeof lr.scrollPct === "number"
        ? {
            lessonId: lr.lessonId,
            scrollPct: Math.max(0, Math.min(100, Math.round(lr.scrollPct))),
            updatedAt:
              typeof lr.updatedAt === "string"
                ? lr.updatedAt
                : new Date().toISOString(),
          }
        : null;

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
      lessonNotes: safeLessonNotes,
      journalEntries: Array.isArray(parsed.journalEntries)
        ? parsed.journalEntries.filter(isValidJournalEntry)
        : [],
      quizAttempts: Array.isArray(parsed.quizAttempts)
        ? parsed.quizAttempts.filter(isValidQuizAttempt)
        : [],
      customCards: safeCustomCards,
      guideSessions: safeGuideSessions,
      moodLogs: safeMoodLogs,
      lastReading: safeLastReading,
      readingPrefs: safeReadingPrefs,
      favoritePodcastIds: Array.isArray(parsed.favoritePodcastIds)
        ? parsed.favoritePodcastIds.filter((x): x is string => typeof x === "string")
        : [],
      customTerms: Array.isArray(parsed.customTerms)
        ? parsed.customTerms.filter(isValidGlossaryTerm)
        : [],
      fontSize: parsed.fontSize === "large" ? "large" : "normal",
      themeMode: safeTheme,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function isValidGlossaryTerm(val: unknown): val is GlossaryTerm {
  if (!val || typeof val !== "object") return false;
  const t = val as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.termVi === "string" &&
    t.termVi.trim().length > 0 &&
    typeof t.category === "string" &&
    typeof t.shortDef === "string"
  );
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
