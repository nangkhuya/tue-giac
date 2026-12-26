export type StudyLevel = "beginner" | "intermediate" | "advanced";

export type ActiveTab =
  | "home"
  | "library"
  | "guide"
  | "glossary"
  | "quiz"
  | "journal";

export type ThemeId =
  | "mind-peace"
  | "wisdom"
  | "ethics"
  | "compassion"
  | "suffering-joy"
  | "impermanence"
  | "mindfulness"
  | "dependent-origination";

export interface SuttaTheme {
  id: ThemeId;
  name: string;
  shortDesc: string;
  imageUrl?: string;
}

export interface MisconceptionPair {
  wrongThought: string;
  wrongPractice: string;
  rightUnderstanding: string;
}

export interface SuttaLesson {
  id: string;
  order: number;
  level: StudyLevel;
  levelLabel: string;
  themeId: ThemeId;
  themeName: string;
  title: string;
  paliTitle: string;
  refCode: string;
  collection: string;
  traditionNote: string;
  sourceNote: string;
  durationMinutes: number;
  wordDensity: "Ngắn gọn" | "Vừa phải" | "Chuyên sâu";
  summary: string;
  excerptPali?: string;
  excerptVi: string;
  excerptLabel: string;
  teacherExplanation: string[];
  keyTakeaways: string[];
  misconceptions: MisconceptionPair[];
  dailyPractice: {
    title: string;
    duration: string;
    steps: string[];
    reflectionPrompt: string;
  };
  termIds: string[];
}

export interface GlossaryTerm {
  id: string;
  termVi: string;
  pali?: string;
  sanskrit?: string;
  hanViet?: string;
  category: string;
  shortDef: string;
  plainExplanation: string;
  dailyExample: string;
  commonMisconception: string;
  relatedSuttaIds: string[];
}

export type QuizScope = "weekly" | "monthly" | "topic";

export interface QuizQuestion {
  id: string;
  suttaId: string;
  themeId: ThemeId;
  level: StudyLevel;
  scope: "weekly" | "monthly";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  refCode: string;
}

export type JournalEntryType =
  | "lesson"
  | "reflection"
  | "guide"
  | "quick"
  | "quote";

export interface JournalEntry {
  id: string;
  date: string; // ISO string
  type: JournalEntryType;
  title: string;
  content: string;
  application?: string;
  tag?: string;
  suttaId?: string;
  refCode?: string;
}

export interface LessonMarginNote {
  highlights: string[];
  notes: Record<string, string>; // key: paragraph index string e.g. "0", "1"
}

export interface QuizAttempt {
  id: string;
  date: string;
  scopeLabel: string;
  correctCount: number;
  totalCount: number;
  reviewedTopics: string[];
}

export interface UserProgress {
  selectedLevel: StudyLevel;
  completedSuttaIds: string[];
  savedTermIds: string[];
  flashcardMasteredIds: string[];
  lessonNotes: Record<string, LessonMarginNote>;
  journalEntries: JournalEntry[];
  quizAttempts: QuizAttempt[];
  fontSize: "normal" | "large";
  themeMode: "light" | "dark";
}

export interface FocusPath {
  id: string;
  title: string;
  subtitle: string;
  durationHint: string;
  description: string;
  lessonIds: string[];
}

export interface UserGroupMembership {
  groupId: string;
  groupName: string;
  inviteCode: string;
}

export interface GroupMember {
  uid: string;
  displayLabel: string;
  role: "owner" | "member";
}

export interface GroupPost {
  id: string;
  authorId: string;
  authorLabel: string;
  kind: "note" | "quote" | "question";
  title: string;
  content: string;
  refCode?: string;
  date: string;
}
