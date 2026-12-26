import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomeView } from "./components/HomeView";
import { LibraryView } from "./components/LibraryView";
import { SuttaReader } from "./components/SuttaReader";
import { GuideView } from "./components/GuideView";
import { GlossaryView } from "./components/GlossaryView";
import { QuizView } from "./components/QuizView";
import { JournalView } from "./components/JournalView";
import {
  ActiveTab,
  JournalEntry,
  QuizAttempt,
  StudyLevel,
  SuttaLesson,
  ThemeId,
  UserProgress,
} from "./types/dharma";
import { loadProgress, saveProgress } from "./utils/storage";

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [activeLesson, setActiveLesson] = useState<SuttaLesson | null>(null);
  const [libraryTheme, setLibraryTheme] = useState<ThemeId | "all">("all");
  const [guidePrefill, setGuidePrefill] = useState<string>("");

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.themeMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [progress.themeMode]);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveLesson(null);
    if (tab === "library") {
      setLibraryTheme("all");
    }
    setActiveTab(tab);
    scrollTop();
  };

  const handleOpenLesson = (lesson: SuttaLesson) => {
    setActiveLesson(lesson);
    scrollTop();
  };

  const handleOpenTheme = (themeId: ThemeId) => {
    setActiveLesson(null);
    setLibraryTheme(themeId);
    setActiveTab("library");
    scrollTop();
  };

  const handleSelectLevel = (level: StudyLevel) => {
    setProgress((prev) => ({ ...prev, selectedLevel: level }));
  };

  const handleToggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      themeMode: prev.themeMode === "dark" ? "light" : "dark",
    }));
  };

  const handleToggleFontSize = () => {
    setProgress((prev) => ({
      ...prev,
      fontSize: prev.fontSize === "large" ? "normal" : "large",
    }));
  };

  const handleToggleSaveTerm = (termId: string) => {
    setProgress((prev) => {
      const exists = prev.savedTermIds.includes(termId);
      return {
        ...prev,
        savedTermIds: exists
          ? prev.savedTermIds.filter((id) => id !== termId)
          : [termId, ...prev.savedTermIds],
      };
    });
  };

  const handleCompleteLesson = (
    lesson: SuttaLesson,
    note: string,
    application: string
  ) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedSuttaIds.includes(lesson.id);
      const nextCompleted = alreadyDone
        ? prev.completedSuttaIds
        : [...prev.completedSuttaIds, lesson.id];

      const shouldAddEntry = !alreadyDone || Boolean(note) || Boolean(application);
      const newEntry: JournalEntry | null = shouldAddEntry
        ? {
            id: `lesson-${Date.now()}`,
            date: new Date().toISOString(),
            type: "lesson",
            title: lesson.title,
            content:
              note ||
              `Đã hoàn thành bài học “${lesson.title}” (${lesson.refCode}): ${lesson.summary}`,
            application: application || lesson.dailyPractice.title,
            suttaId: lesson.id,
            refCode: lesson.refCode,
          }
        : null;

      return {
        ...prev,
        completedSuttaIds: nextCompleted,
        journalEntries: newEntry
          ? [newEntry, ...prev.journalEntries]
          : prev.journalEntries,
      };
    });
  };

  const handleAddJournalEntry = (
    title: string,
    content: string,
    application: string
  ) => {
    const newEntry: JournalEntry = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString(),
      type: "reflection",
      title,
      content,
      application: application || undefined,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
  };

  const handleSaveGuideReply = (title: string, content: string) => {
    const newEntry: JournalEntry = {
      id: `guide-${Date.now()}`,
      date: new Date().toISOString(),
      type: "guide",
      title,
      content,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
  };

  const handleDeleteEntry = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
  };

  const handleRecordQuizAttempt = (attempt: QuizAttempt) => {
    setProgress((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 30),
    }));
  };

  const handleAskTeacherFromLesson = (prompt: string) => {
    setActiveLesson(null);
    setGuidePrefill(prompt);
    setActiveTab("guide");
    scrollTop();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1]">
      <Header activeTab={activeTab} onNavigate={handleNavigate} />

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10">
        {activeLesson ? (
          <SuttaReader
            lesson={activeLesson}
            isCompleted={progress.completedSuttaIds.includes(activeLesson.id)}
            fontSize={progress.fontSize}
            savedTermIds={progress.savedTermIds}
            onToggleFontSize={handleToggleFontSize}
            onToggleSaveTerm={handleToggleSaveTerm}
            onCompleteLesson={handleCompleteLesson}
            onBack={() => {
              setActiveLesson(null);
              scrollTop();
            }}
            onOpenLesson={handleOpenLesson}
            onAskTeacher={handleAskTeacherFromLesson}
          />
        ) : activeTab === "home" ? (
          <HomeView
            progress={progress}
            onSelectLevel={handleSelectLevel}
            onOpenLesson={handleOpenLesson}
            onNavigate={handleNavigate}
            onOpenTheme={handleOpenTheme}
          />
        ) : activeTab === "library" ? (
          <LibraryView
            completedIds={progress.completedSuttaIds}
            initialTheme={libraryTheme}
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === "guide" ? (
          <GuideView
            defaultLevel={progress.selectedLevel}
            prefillPrompt={guidePrefill}
            onConsumePrefill={() => setGuidePrefill("")}
            onSaveToJournal={handleSaveGuideReply}
          />
        ) : activeTab === "glossary" ? (
          <GlossaryView
            savedTermIds={progress.savedTermIds}
            onToggleSaveTerm={handleToggleSaveTerm}
            onOpenLesson={handleOpenLesson}
          />
        ) : activeTab === "quiz" ? (
          <QuizView
            completedSuttaIds={progress.completedSuttaIds}
            attempts={progress.quizAttempts}
            onRecordAttempt={handleRecordQuizAttempt}
            onOpenLesson={handleOpenLesson}
          />
        ) : (
          <JournalView
            progress={progress}
            onAddEntry={handleAddJournalEntry}
            onDeleteEntry={handleDeleteEntry}
            onOpenLesson={handleOpenLesson}
          />
        )}
      </main>

      <Footer
        themeMode={progress.themeMode}
        fontSize={progress.fontSize}
        onToggleTheme={handleToggleTheme}
        onToggleFontSize={handleToggleFontSize}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
