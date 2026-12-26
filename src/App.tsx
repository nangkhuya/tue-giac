import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomeView } from "./components/HomeView";
import { LibraryView } from "./components/LibraryView";
import { SuttaReader } from "./components/SuttaReader";
import { GuideView } from "./components/GuideView";
import { GlossaryView } from "./components/GlossaryView";
import { ReviewHubView } from "./components/ReviewHubView";
import { JournalView } from "./components/JournalView";
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutAccount,
  testFirestoreConnection,
} from "./firebase";
import {
  ActiveTab,
  JournalEntry,
  LessonMarginNote,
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
  const [focusMode, setFocusMode] = useState(false);
  const [libraryTheme, setLibraryTheme] = useState<ThemeId | "all">("all");
  const [guidePrefill, setGuidePrefill] = useState<string>("");

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "local" | "syncing" | "synced" | "error"
  >("local");
  const [syncError, setSyncError] = useState<string | null>(null);

  const cloudInitializedRef = useRef(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Startup Firestore connectivity check
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Mirror state locally for instant zero-latency offline reading
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Apply light / dark theme class cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (progress.themeMode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [progress.themeMode]);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        cloudInitializedRef.current = false;
        setSyncStatus("local");
        setSyncError(null);
      }
    });
    return unsubscribe;
  }, []);

  // Real-time Cloud Sync (gated on verified authenticated user)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;

    let cancelled = false;
    setSyncStatus("syncing");
    setSyncError(null);

    const userDocRef = doc(db, "users", uid);
    const journalPath = `users/${uid}/journal`;
    const lessonNotesPath = `users/${uid}/lessonNotes`;
    const attemptsPath = `users/${uid}/quizAttempts`;

    let unsubPref: (() => void) | undefined;
    let unsubJournal: (() => void) | undefined;
    let unsubLessonNotes: (() => void) | undefined;
    let unsubAttempts: (() => void) | undefined;

    const bootstrapAndListen = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;

        if (!snap.exists()) {
          // First-time cloud sign-in: gently carry over local preferences
          const local = progressRef.current;
          await setDoc(userDocRef, {
            ownerId: uid,
            selectedLevel: local.selectedLevel,
            fontSize: local.fontSize,
            themeMode: local.themeMode,
            completedSuttaIds: local.completedSuttaIds.slice(0, 100),
            savedTermIds: local.savedTermIds.slice(0, 200),
            flashcardMasteredIds: local.flashcardMasteredIds.slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        cloudInitializedRef.current = true;

        unsubPref = onSnapshot(
          userDocRef,
          (docSnap) => {
            if (!docSnap.exists()) return;
            const d = docSnap.data();
            setProgress((prev) => ({
              ...prev,
              selectedLevel:
                d.selectedLevel === "intermediate" ||
                d.selectedLevel === "advanced"
                  ? d.selectedLevel
                  : "beginner",
              fontSize: d.fontSize === "large" ? "large" : "normal",
              themeMode: d.themeMode === "dark" ? "dark" : "light",
              completedSuttaIds: Array.isArray(d.completedSuttaIds)
                ? d.completedSuttaIds
                : prev.completedSuttaIds,
              savedTermIds: Array.isArray(d.savedTermIds)
                ? d.savedTermIds
                : prev.savedTermIds,
              flashcardMasteredIds: Array.isArray(d.flashcardMasteredIds)
                ? d.flashcardMasteredIds
                : prev.flashcardMasteredIds,
            }));
            setSyncStatus("synced");
          },
          (error) => {
            setSyncStatus("error");
            setSyncError("Chưa đồng bộ được cấu hình cá nhân từ đám mây.");
            handleFirestoreError(error, OperationType.GET, `users/${uid}`);
          }
        );

        const journalQuery = query(
          collection(db, journalPath),
          where("ownerId", "==", uid),
          orderBy("createdAt", "desc"),
          limit(100)
        );
        unsubJournal = onSnapshot(
          journalQuery,
          (snapshot) => {
            const entries: JournalEntry[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                date: typeof d.date === "string" ? d.date : new Date().toISOString(),
                  type:
                  d.type === "lesson" ||
                  d.type === "guide" ||
                  d.type === "quick" ||
                  d.type === "quote"
                    ? d.type
                    : "reflection",
                title: typeof d.title === "string" ? d.title : "Ghi chép",
                content: typeof d.content === "string" ? d.content : "",
                application:
                  typeof d.application === "string" && d.application
                    ? d.application
                    : undefined,
                tag: typeof d.tag === "string" && d.tag ? d.tag : undefined,
                suttaId: typeof d.suttaId === "string" ? d.suttaId : undefined,
                refCode: typeof d.refCode === "string" ? d.refCode : undefined,
              };
            });
            setProgress((prev) => ({ ...prev, journalEntries: entries }));
          },
          (error) => {
            setSyncStatus("error");
            setSyncError("Chưa tải được danh sách Sổ tay từ đám mây.");
            handleFirestoreError(error, OperationType.LIST, journalPath);
          }
        );

        const lessonNotesQuery = query(
          collection(db, lessonNotesPath),
          where("ownerId", "==", uid),
          limit(50)
        );
        unsubLessonNotes = onSnapshot(
          lessonNotesQuery,
          (snapshot) => {
            const notesMap: Record<string, LessonMarginNote> = {};
            snapshot.docs.forEach((docSnap) => {
              const d = docSnap.data();
              const lessonId =
                typeof d.lessonId === "string" ? d.lessonId : docSnap.id;
              const highlights = Array.isArray(d.highlights)
                ? d.highlights.filter((h): h is string => typeof h === "string")
                : [];
              const notes: Record<string, string> = {};
              if (d.notes && typeof d.notes === "object") {
                Object.entries(d.notes as Record<string, unknown>).forEach(
                  ([k, v]) => {
                    if (typeof v === "string") notes[k] = v;
                  }
                );
              }
              notesMap[lessonId] = { highlights, notes };
            });
            setProgress((prev) => ({ ...prev, lessonNotes: notesMap }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, lessonNotesPath);
          }
        );

        const attemptsQuery = query(
          collection(db, attemptsPath),
          where("ownerId", "==", uid),
          orderBy("createdAt", "desc"),
          limit(30)
        );
        unsubAttempts = onSnapshot(
          attemptsQuery,
          (snapshot) => {
            const items: QuizAttempt[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                date: typeof d.date === "string" ? d.date : new Date().toISOString(),
                scopeLabel:
                  typeof d.scopeLabel === "string" ? d.scopeLabel : "Ôn tập",
                correctCount:
                  typeof d.correctCount === "number" ? d.correctCount : 0,
                totalCount: typeof d.totalCount === "number" ? d.totalCount : 1,
                reviewedTopics: Array.isArray(d.reviewedTopics)
                  ? d.reviewedTopics
                  : [],
              };
            });
            setProgress((prev) => ({ ...prev, quizAttempts: items }));
          },
          (error) => {
            setSyncStatus("error");
            handleFirestoreError(error, OperationType.LIST, attemptsPath);
          }
        );
      } catch (error) {
        if (!cancelled) {
          setSyncStatus("error");
          setSyncError(
            "Không thể kết nối đám mây lúc này. Dữ liệu vẫn được lưu an toàn trên máy."
          );
          console.error("Cloud sync bootstrap error:", error);
        }
      }
    };

    void bootstrapAndListen();

    return () => {
      cancelled = true;
      unsubPref?.();
      unsubJournal?.();
      unsubLessonNotes?.();
      unsubAttempts?.();
    };
  }, [authReady, uid]);

  // Helper to sync compact UserPreference fields cleanly
  const pushPrefsUpdate = async (fields: Record<string, unknown>) => {
    if (!uid || !cloudInitializedRef.current) return;
    const ref = doc(db, "users", uid);
    try {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setSyncStatus("error");
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const pushJournalCreate = async (entry: JournalEntry) => {
    if (!uid || !cloudInitializedRef.current) return;
    const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
    const path = `users/${uid}/journal`;
    const payload: Record<string, unknown> = {
      ownerId: uid,
      type: entry.type,
      title: entry.title.slice(0, 200),
      content: entry.content.slice(0, 8000),
      date: entry.date.slice(0, 40),
      createdAt: serverTimestamp(),
    };
    if (entry.application) payload.application = entry.application.slice(0, 600);
    if (entry.tag) payload.tag = entry.tag.slice(0, 60);
    if (entry.suttaId) payload.suttaId = entry.suttaId.slice(0, 64);
    if (entry.refCode) payload.refCode = entry.refCode.slice(0, 40);

    try {
      await setDoc(doc(db, path, safeId), payload);
    } catch (error) {
      setSyncStatus("error");
      handleFirestoreError(error, OperationType.CREATE, `${path}/${safeId}`);
    }
  };

  const handleSignIn = async () => {
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes("popup-closed")) return;
      setSyncError("Chưa hoàn tất đăng nhập Google. Bạn vui lòng thử lại nhé.");
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAccount();
    } catch {
      setSyncError("Không thể đăng xuất lúc này.");
    }
  };

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigate = (tab: ActiveTab) => {
    setActiveLesson(null);
    setFocusMode(false);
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
    void pushPrefsUpdate({ selectedLevel: level });
  };

  const handleToggleTheme = () => {
    const next = progress.themeMode === "dark" ? "light" : "dark";
    setProgress((prev) => ({ ...prev, themeMode: next }));
    void pushPrefsUpdate({ themeMode: next });
  };

  const handleToggleFontSize = () => {
    const next = progress.fontSize === "large" ? "normal" : "large";
    setProgress((prev) => ({ ...prev, fontSize: next }));
    void pushPrefsUpdate({ fontSize: next });
  };

  const handleToggleSaveTerm = (termId: string) => {
    const exists = progress.savedTermIds.includes(termId);
    const next = exists
      ? progress.savedTermIds.filter((id) => id !== termId)
      : [termId, ...progress.savedTermIds].slice(0, 200);
    setProgress((prev) => ({ ...prev, savedTermIds: next }));
    void pushPrefsUpdate({ savedTermIds: next });
  };

  const handleToggleMastered = (cardId: string, mastered: boolean) => {
    const current = progress.flashcardMasteredIds;
    const next = mastered
      ? Array.from(new Set([cardId, ...current])).slice(0, 200)
      : current.filter((id) => id !== cardId);
    setProgress((prev) => ({ ...prev, flashcardMasteredIds: next }));
    void pushPrefsUpdate({ flashcardMasteredIds: next });
  };

  const handleCompleteLesson = (
    lesson: SuttaLesson,
    note: string,
    application: string
  ) => {
    const alreadyDone = progress.completedSuttaIds.includes(lesson.id);
    const nextCompleted = alreadyDone
      ? progress.completedSuttaIds
      : [...progress.completedSuttaIds, lesson.id].slice(0, 100);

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

    setProgress((prev) => ({
      ...prev,
      completedSuttaIds: nextCompleted,
      journalEntries: newEntry
        ? [newEntry, ...prev.journalEntries]
        : prev.journalEntries,
    }));

    if (!alreadyDone) {
      void pushPrefsUpdate({ completedSuttaIds: nextCompleted });
    }
    if (newEntry) {
      void pushJournalCreate(newEntry);
    }
  };

  const handleSaveQuickPractice = (lesson: SuttaLesson) => {
    const newEntry: JournalEntry = {
      id: `quick-${Date.now()}`,
      date: new Date().toISOString(),
      type: "quick",
      title: `5 phút hôm nay: ${lesson.title}`,
      content: lesson.keyTakeaways[0],
      application: lesson.dailyPractice.title,
      suttaId: lesson.id,
      refCode: lesson.refCode,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleAddJournalEntry = (
    title: string,
    content: string,
    application: string,
    tag?: string
  ) => {
    const newEntry: JournalEntry = {
      id: `note-${Date.now()}`,
      date: new Date().toISOString(),
      type: "reflection",
      title,
      content,
      application: application || undefined,
      tag: tag || undefined,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleSaveQuote = (lesson: SuttaLesson, quoteText: string) => {
    const trimmed = quoteText.trim();
    if (!trimmed) return;
    const newEntry: JournalEntry = {
      id: `quote-${Date.now()}`,
      date: new Date().toISOString(),
      type: "quote",
      title: `Trích dẫn: ${lesson.title}`,
      content: trimmed.slice(0, 8000),
      tag: lesson.themeName,
      suttaId: lesson.id,
      refCode: lesson.refCode,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleSaveLessonNote = async (
    lessonId: string,
    nextNote: LessonMarginNote
  ) => {
    const safeHighlights = nextNote.highlights.slice(0, 30);
    const trimmedNotes: Record<string, string> = {};
    Object.entries(nextNote.notes)
      .slice(0, 30)
      .forEach(([k, v]) => {
        if (typeof v === "string" && v.trim()) {
          trimmedNotes[k.slice(0, 20)] = v.trim().slice(0, 500);
        }
      });
    const sanitized: LessonMarginNote = {
      highlights: safeHighlights,
      notes: trimmedNotes,
    };
    setProgress((prev) => ({
      ...prev,
      lessonNotes: {
        ...prev.lessonNotes,
        [lessonId]: sanitized,
      },
    }));

    if (uid && cloudInitializedRef.current) {
      const safeId = lessonId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
      const path = `users/${uid}/lessonNotes`;
      try {
        await setDoc(doc(db, path, safeId), {
          ownerId: uid,
          lessonId: safeId,
          highlights: sanitized.highlights,
          notes: sanitized.notes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        setSyncStatus("error");
        handleFirestoreError(error, OperationType.WRITE, `${path}/${safeId}`);
      }
    }
  };

  const handleUpdateJournalEntry = async (
    id: string,
    patch: { title: string; content: string; application: string; tag: string }
  ) => {
    setProgress((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              title: patch.title,
              content: patch.content,
              application: patch.application || undefined,
              tag: patch.tag || undefined,
            }
          : entry
      ),
    }));

    if (uid && cloudInitializedRef.current) {
      const path = `users/${uid}/journal/${id}`;
      try {
        await updateDoc(doc(db, "users", uid, "journal", id), {
          title: patch.title.slice(0, 200),
          content: patch.content.slice(0, 8000),
          application: patch.application.slice(0, 600),
          tag: patch.tag.slice(0, 60),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        setSyncStatus("error");
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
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
    void pushJournalCreate(newEntry);
  };

  const handleDeleteEntry = async (id: string) => {
    setProgress((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((e) => e.id !== id),
    }));
    if (uid && cloudInitializedRef.current) {
      const path = `users/${uid}/journal/${id}`;
      try {
        await deleteDoc(doc(db, "users", uid, "journal", id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const handleRecordQuizAttempt = async (attempt: QuizAttempt) => {
    setProgress((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 30),
    }));
    if (uid && cloudInitializedRef.current) {
      const safeId = attempt.id.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
      const path = `users/${uid}/quizAttempts`;
      try {
        await setDoc(doc(db, path, safeId), {
          ownerId: uid,
          scopeLabel: attempt.scopeLabel.slice(0, 80),
          correctCount: Math.max(0, Math.min(attempt.correctCount, attempt.totalCount)),
          totalCount: Math.max(1, Math.min(attempt.totalCount, 100)),
          reviewedTopics: attempt.reviewedTopics.slice(0, 30),
          date: attempt.date.slice(0, 40),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `${path}/${safeId}`);
      }
    }
  };

  const handleImportProgress = (incoming: Partial<UserProgress>) => {
    const prev = progressRef.current;
    const mergedCompleted = Array.from(
      new Set([
        ...prev.completedSuttaIds,
        ...(Array.isArray(incoming.completedSuttaIds)
          ? incoming.completedSuttaIds
          : []),
      ])
    ).slice(0, 100);
    const mergedTerms = Array.from(
      new Set([
        ...prev.savedTermIds,
        ...(Array.isArray(incoming.savedTermIds) ? incoming.savedTermIds : []),
      ])
    ).slice(0, 200);
    const mergedMastered = Array.from(
      new Set([
        ...prev.flashcardMasteredIds,
        ...(Array.isArray(incoming.flashcardMasteredIds)
          ? incoming.flashcardMasteredIds
          : []),
      ])
    ).slice(0, 200);

    const existingIds = new Set(prev.journalEntries.map((e) => e.id));
    const newEntries = Array.isArray(incoming.journalEntries)
      ? incoming.journalEntries.filter((e) => e?.id && !existingIds.has(e.id))
      : [];

    setProgress({
      ...prev,
      completedSuttaIds: mergedCompleted,
      savedTermIds: mergedTerms,
      flashcardMasteredIds: mergedMastered,
      journalEntries: [...newEntries, ...prev.journalEntries],
    });

    void pushPrefsUpdate({
      completedSuttaIds: mergedCompleted,
      savedTermIds: mergedTerms,
      flashcardMasteredIds: mergedMastered,
    });
    newEntries.slice(0, 20).forEach((entry) => {
      void pushJournalCreate(entry);
    });
  };

  const handleAskTeacherFromLesson = (prompt: string) => {
    setActiveLesson(null);
    setGuidePrefill(prompt);
    setActiveTab("guide");
    scrollTop();
  };

  const hideChrome = Boolean(activeLesson && focusMode);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1]">
      {!hideChrome && (
        <Header activeTab={activeTab} onNavigate={handleNavigate} />
      )}

      <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10">
        {activeLesson ? (
          <SuttaReader
            lesson={activeLesson}
            isCompleted={progress.completedSuttaIds.includes(activeLesson.id)}
            fontSize={progress.fontSize}
            focusMode={focusMode}
            savedTermIds={progress.savedTermIds}
            lessonNote={
              progress.lessonNotes[activeLesson.id] || {
                highlights: [],
                notes: {},
              }
            }
            onToggleFontSize={handleToggleFontSize}
            onToggleFocusMode={() => setFocusMode((f) => !f)}
            onToggleSaveTerm={handleToggleSaveTerm}
            onSaveLessonNote={(lessonId, next) =>
              void handleSaveLessonNote(lessonId, next)
            }
            onSaveQuote={handleSaveQuote}
            onCompleteLesson={handleCompleteLesson}
            onBack={() => {
              setActiveLesson(null);
              setFocusMode(false);
              scrollTop();
            }}
            onOpenLesson={handleOpenLesson}
            onAskTeacher={handleAskTeacherFromLesson}
          />
        ) : activeTab === "home" ? (
          <HomeView
            progress={progress}
            userEmail={user?.email ?? null}
            syncStatus={syncStatus}
            onSignIn={() => void handleSignIn()}
            onSelectLevel={handleSelectLevel}
            onOpenLesson={handleOpenLesson}
            onSaveQuickPractice={handleSaveQuickPractice}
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
          <ReviewHubView
            completedSuttaIds={progress.completedSuttaIds}
            savedTermIds={progress.savedTermIds}
            flashcardMasteredIds={progress.flashcardMasteredIds}
            attempts={progress.quizAttempts}
            onRecordAttempt={(a) => void handleRecordQuizAttempt(a)}
            onToggleMastered={handleToggleMastered}
            onOpenLesson={handleOpenLesson}
            onOpenGlossary={() => handleNavigate("glossary")}
          />
        ) : (
          <JournalView
            progress={progress}
            uid={uid ?? null}
            userEmail={user?.email ?? null}
            userDisplayName={user?.displayName ?? null}
            syncStatus={syncStatus}
            syncError={syncError}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onImportProgress={handleImportProgress}
            onAddEntry={handleAddJournalEntry}
            onUpdateEntry={(id, patch) => void handleUpdateJournalEntry(id, patch)}
            onDeleteEntry={(id) => void handleDeleteEntry(id)}
            onOpenLesson={handleOpenLesson}
          />
        )}
      </main>

      {!hideChrome && (
        <Footer
          themeMode={progress.themeMode}
          fontSize={progress.fontSize}
          onToggleTheme={handleToggleTheme}
          onToggleFontSize={handleToggleFontSize}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
