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
import { SidebarNav } from "./components/SidebarNav";
import { BottomNav } from "./components/BottomNav";
import { Footer } from "./components/Footer";
import { HomeView } from "./components/HomeView";
import { LibraryView } from "./components/LibraryView";
import { SuttaReader } from "./components/SuttaReader";
import { GuideView } from "./components/GuideView";
import { GlossaryView } from "./components/GlossaryView";
import { ReviewHubView } from "./components/ReviewHubView";
import { JournalView } from "./components/JournalView";
import { GlobalSearchModal } from "./components/GlobalSearchModal";
import { GlobalSelectionAnnotator } from "./components/GlobalSelectionAnnotator";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PodcastPlayerBar } from "./components/PodcastPlayerBar";
import { MeditationBellModal } from "./components/MeditationBellModal";
import { QuickCalmModal } from "./components/QuickCalmModal";
import { ReadingComfortModal } from "./components/ReadingComfortModal";
import { getTodayDateKey } from "./components/MoodCheckCard";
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
  CustomFlashcard,
  GlossaryTerm,
  GuideSession,
  GuideSessionMessage,
  JournalEntry,
  JournalEntryType,
  LessonMarginNote,
  MoodLog,
  MoodType,
  QuizAttempt,
  ReadingPreferences,
  StudyLevel,
  SuttaLesson,
  ThemeId,
  ThemeMode,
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
  const [pageSearchQueries, setPageSearchQueries] = useState<
    Partial<Record<ActiveTab, string>>
  >({});
  const [pendingGuideSessionId, setPendingGuideSessionId] = useState<
    string | null
  >(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showQuickCalm, setShowQuickCalm] = useState(false);
  const [showBell, setShowBell] = useState(false);
  const [showComfort, setShowComfort] = useState(false);
  const [hideBottomNav, setHideBottomNav] = useState(false);
  const [podcastQueue, setPodcastQueue] = useState<{
    playlist: SuttaLesson[];
    startIndex: number;
  } | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<
    "local" | "syncing" | "synced" | "error"
  >("local");
  const [syncError, setSyncError] = useState<string | null>(null);

  const cloudInitializedRef = useRef(false);
  const freshCloudRejectedRef = useRef(false);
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

  // Apply accent color token safely on root html element
  useEffect(() => {
    const accent = progress.readingPrefs?.accentColor || "forest";
    document.documentElement.dataset.accent = accent;
  }, [progress.readingPrefs?.accentColor]);

  // Apply global font scale so the T button works on every screen
  useEffect(() => {
    document.documentElement.dataset.fontSize = progress.fontSize;
  }, [progress.fontSize]);

  // Auto-hide mobile BottomNav when scrolling down inside a lesson
  useEffect(() => {
    if (!activeLesson) {
      setHideBottomNav(false);
      return;
    }
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 60) {
        setHideBottomNav(false);
      } else if (y - lastY > 14) {
        setHideBottomNav(true);
      } else if (lastY - y > 10) {
        setHideBottomNav(false);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [activeLesson]);

  // Apply light / fresh / dark theme class cleanly (supports OS dark mode)
  useEffect(() => {
    const mediaQuery =
      typeof window !== "undefined" && window.matchMedia
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;

    const applyTheme = () => {
      const root = document.documentElement;
      root.classList.remove("dark", "sepia", "fresh");

      let resolvedMetaColor = "#1f4a3c";
      if (progress.readingPrefs?.autoSystemDark && mediaQuery?.matches) {
        root.classList.add("dark");
        resolvedMetaColor = "#1d1f1d";
      } else if (progress.themeMode === "dark") {
        root.classList.add("dark");
        resolvedMetaColor = "#1d1f1d";
      } else if (progress.themeMode === "fresh") {
        root.classList.add("fresh");
        resolvedMetaColor = "#eaf1f3";
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute("content", resolvedMetaColor);
      }
    };

    applyTheme();
    const onMediaChange = () => applyTheme();
    if (progress.readingPrefs?.autoSystemDark && mediaQuery) {
      mediaQuery.addEventListener("change", onMediaChange);
    }

    return () => {
      if (mediaQuery) mediaQuery.removeEventListener("change", onMediaChange);
    };
  }, [progress.themeMode, progress.readingPrefs?.autoSystemDark]);

  // Global quick search shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        cloudInitializedRef.current = false;
        freshCloudRejectedRef.current = false;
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
    const guideSessionsPath = `users/${uid}/guideSessions`;
    const customCardsPath = `users/${uid}/customCards`;
    const moodLogsPath = `users/${uid}/moodLogs`;

    let unsubPref: (() => void) | undefined;
    let unsubJournal: (() => void) | undefined;
    let unsubLessonNotes: (() => void) | undefined;
    let unsubAttempts: (() => void) | undefined;
    let unsubGuideSessions: (() => void) | undefined;
    let unsubCustomCards: (() => void) | undefined;
    let unsubMoodLogs: (() => void) | undefined;

    const bootstrapAndListen = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;

        if (!snap.exists()) {
          // First-time cloud sign-in: gently carry over all local preferences
          const local = progressRef.current;
          const initialDoc: Record<string, unknown> = {
            ownerId: uid,
            selectedLevel: local.selectedLevel,
            fontSize: local.fontSize,
            themeMode: local.themeMode,
            completedSuttaIds: local.completedSuttaIds.slice(0, 100),
            savedTermIds: local.savedTermIds.slice(0, 200),
            flashcardMasteredIds: local.flashcardMasteredIds.slice(0, 200),
            favoritePodcastIds: (local.favoritePodcastIds || []).slice(0, 50),
            readingFont: local.readingPrefs.fontFamily,
            readingLeading: local.readingPrefs.lineHeight,
            readingWidth: local.readingPrefs.maxWidth,
            autoSepiaEvening: local.readingPrefs.autoSepiaEvening,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (local.lastReading?.lessonId) {
            initialDoc.lastLessonId = local.lastReading.lessonId.slice(0, 64);
            initialDoc.lastScrollPct = Math.max(
              0,
              Math.min(100, Math.round(local.lastReading.scrollPct))
            );
          }
          try {
            await setDoc(userDocRef, initialDoc);
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            if (
              local.themeMode === "fresh" &&
              (msg.includes("permission-denied") || msg.includes("insufficient permissions"))
            ) {
              // Remote Firestore rules may not yet include 'fresh'; keep 'fresh' locally and bootstrap cleanly.
              freshCloudRejectedRef.current = true;
              await setDoc(userDocRef, { ...initialDoc, themeMode: "light" });
            } else {
              throw error;
            }
          }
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
              themeMode:
                d.themeMode === "dark"
                  ? "dark"
                  : d.themeMode === "fresh"
                  ? "fresh"
                  : freshCloudRejectedRef.current && prev.themeMode === "fresh"
                  ? "fresh"
                  : "light",
              completedSuttaIds: Array.isArray(d.completedSuttaIds)
                ? d.completedSuttaIds
                : prev.completedSuttaIds,
              savedTermIds: Array.isArray(d.savedTermIds)
                ? d.savedTermIds
                : prev.savedTermIds,
              flashcardMasteredIds: Array.isArray(d.flashcardMasteredIds)
                ? d.flashcardMasteredIds
                : prev.flashcardMasteredIds,
              favoritePodcastIds: Array.isArray(d.favoritePodcastIds)
                ? d.favoritePodcastIds.filter(
                    (id): id is string => typeof id === "string"
                  )
                : prev.favoritePodcastIds,
              lastReading:
                typeof d.lastLessonId === "string" && d.lastLessonId
                  ? {
                      lessonId: d.lastLessonId,
                      scrollPct:
                        typeof d.lastScrollPct === "number"
                          ? Math.max(0, Math.min(100, Math.round(d.lastScrollPct)))
                          : 0,
                      updatedAt: new Date().toISOString(),
                    }
                  : prev.lastReading,
              readingPrefs: {
                fontFamily:
                  d.readingFont === "sans" || d.readingFont === "serif"
                    ? d.readingFont
                    : prev.readingPrefs.fontFamily,
                lineHeight:
                  d.readingLeading === "snug" ||
                  d.readingLeading === "relaxed" ||
                  d.readingLeading === "spacious"
                    ? d.readingLeading
                    : prev.readingPrefs.lineHeight,
                maxWidth:
                  d.readingWidth === "narrow" ||
                  d.readingWidth === "medium" ||
                  d.readingWidth === "wide"
                    ? d.readingWidth
                    : prev.readingPrefs.maxWidth,
                autoSepiaEvening:
                  typeof d.autoSepiaEvening === "boolean"
                    ? d.autoSepiaEvening
                    : prev.readingPrefs.autoSepiaEvening,
                accentColor: prev.readingPrefs.accentColor || "forest",
                autoSystemDark: Boolean(prev.readingPrefs.autoSystemDark),
              },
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

        const guideSessionsQuery = query(
          collection(db, guideSessionsPath),
          where("ownerId", "==", uid),
          orderBy("createdAt", "desc"),
          limit(30)
        );
        unsubGuideSessions = onSnapshot(
          guideSessionsQuery,
          (snapshot) => {
            const items: GuideSession[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              let messages: GuideSessionMessage[] = [];
              if (typeof d.messagesJson === "string") {
                try {
                  const parsed = JSON.parse(d.messagesJson);
                  if (Array.isArray(parsed)) {
                    messages = parsed.filter(
                      (m): m is GuideSessionMessage =>
                        Boolean(m) &&
                        typeof m.id === "string" &&
                        (m.role === "user" || m.role === "assistant") &&
                        typeof m.content === "string"
                    );
                  }
                } catch {
                  messages = [];
                }
              }
              return {
                id: docSnap.id,
                title:
                  typeof d.title === "string" && d.title
                    ? d.title
                    : "Cuộc trò chuyện cùng Thầy",
                mode: d.mode === "situation" ? "situation" : "teacher",
                ...(typeof d.tag === "string" && d.tag.trim()
                  ? { tag: d.tag.trim().slice(0, 60) }
                  : {}),
                messages,
                updatedAt:
                  typeof d.updatedAt === "string"
                    ? d.updatedAt
                    : new Date().toISOString(),
              };
            });
            setProgress((prev) => ({ ...prev, guideSessions: items }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, guideSessionsPath);
          }
        );

        const customCardsQuery = query(
          collection(db, customCardsPath),
          where("ownerId", "==", uid),
          orderBy("createdAt", "desc"),
          limit(80)
        );
        unsubCustomCards = onSnapshot(
          customCardsQuery,
          (snapshot) => {
            const items: CustomFlashcard[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                front: typeof d.front === "string" ? d.front : "",
                back: typeof d.back === "string" ? d.back : "",
                hint:
                  typeof d.hint === "string" && d.hint ? d.hint : undefined,
                date:
                  typeof d.date === "string" ? d.date : new Date().toISOString(),
              };
            });
            setProgress((prev) => ({ ...prev, customCards: items }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, customCardsPath);
          }
        );

        const moodLogsQuery = query(
          collection(db, moodLogsPath),
          where("ownerId", "==", uid),
          limit(90)
        );
        unsubMoodLogs = onSnapshot(
          moodLogsQuery,
          (snapshot) => {
            const items: MoodLog[] = snapshot.docs
              .map((docSnap) => {
                const d = docSnap.data();
                const mood: MoodType =
                  d.mood === "stressed" ||
                  d.mood === "grateful" ||
                  d.mood === "reflective"
                    ? d.mood
                    : "peaceful";
                return {
                  dateKey:
                    typeof d.dateKey === "string" ? d.dateKey : docSnap.id,
                  mood,
                  note:
                    typeof d.note === "string" && d.note.trim()
                      ? d.note.trim()
                      : undefined,
                  updatedAt: new Date().toISOString(),
                };
              })
              .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
              .slice(0, 60);
            setProgress((prev) => ({ ...prev, moodLogs: items }));
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, moodLogsPath);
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
      unsubGuideSessions?.();
      unsubCustomCards?.();
      unsubMoodLogs?.();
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
      const msg = error instanceof Error ? error.message : String(error);
      if (
        fields.themeMode === "fresh" &&
        Object.keys(fields).length === 1 &&
        (msg.includes("permission-denied") || msg.includes("insufficient permissions"))
      ) {
        // Keep 'fresh' locally when remote rules haven't been updated yet.
        freshCloudRejectedRef.current = true;
        return;
      }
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

  const handleChangeTheme = (next: ThemeMode) => {
    if (next !== "fresh") {
      freshCloudRejectedRef.current = false;
    }
    setProgress((prev) => ({ ...prev, themeMode: next }));
    void pushPrefsUpdate({ themeMode: next });
  };

  const handleCycleTheme = () => {
    const next: ThemeMode =
      progress.themeMode === "light"
        ? "fresh"
        : progress.themeMode === "fresh"
        ? "dark"
        : "light";
    handleChangeTheme(next);
  };

  const handleToggleFontSize = () => {
    const next = progress.fontSize === "large" ? "normal" : "large";
    setProgress((prev) => ({ ...prev, fontSize: next }));
    void pushPrefsUpdate({ fontSize: next });
  };

  const handleChangeReadingPrefs = (next: ReadingPreferences) => {
    setProgress((prev) => ({ ...prev, readingPrefs: next }));
    void pushPrefsUpdate({
      readingFont: next.fontFamily,
      readingLeading: next.lineHeight,
      readingWidth: next.maxWidth,
      autoSepiaEvening: next.autoSepiaEvening,
    });
  };

  const handleLogMeditation = (minutes: number) => {
    const newEntry: JournalEntry = {
      id: `bell-${Date.now()}`,
      date: new Date().toISOString(),
      type: "quick",
      title: `Ngồi yên ${minutes} phút cùng chuông nhẹ`,
      content: `Dành ${minutes} phút lặng yên, theo dõi hơi thở tự nhiên và buông bớt vội vàng.`,
      tag: "Ngồi yên",
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleUpdateResume = async (lessonId: string, scrollPct: number) => {
    const safeLessonId = lessonId.slice(0, 64);
    const safePct = Math.max(0, Math.min(100, Math.round(scrollPct)));
    setProgress((prev) => ({
      ...prev,
      lastReading: {
        lessonId: safeLessonId,
        scrollPct: safePct,
        updatedAt: new Date().toISOString(),
      },
    }));
    await pushPrefsUpdate({
      lastLessonId: safeLessonId,
      lastScrollPct: safePct,
    });
  };

  const handleSaveMood = async (mood: MoodType, note: string) => {
    const dateKey = getTodayDateKey();
    const trimmedNote = note.trim().slice(0, 300);
    const entry: MoodLog = {
      dateKey,
      mood,
      ...(trimmedNote ? { note: trimmedNote } : {}),
      updatedAt: new Date().toISOString(),
    };
    setProgress((prev) => {
      const rest = (prev.moodLogs || []).filter((m) => m.dateKey !== dateKey);
      return {
        ...prev,
        moodLogs: [entry, ...rest]
          .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
          .slice(0, 60),
      };
    });

    if (uid && cloudInitializedRef.current) {
      const path = `users/${uid}/moodLogs/${dateKey}`;
      const ref = doc(db, "users", uid, "moodLogs", dateKey);
      try {
        const existing = await getDoc(ref);
        if (existing.exists()) {
          await updateDoc(ref, {
            mood,
            note: trimmedNote,
            updatedAt: serverTimestamp(),
          });
        } else {
          const payload: Record<string, unknown> = {
            ownerId: uid,
            dateKey,
            mood,
            updatedAt: serverTimestamp(),
          };
          if (trimmedNote) payload.note = trimmedNote;
          await setDoc(ref, payload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  };

  const handleSaveFamilyNote = (
    title: string,
    content: string,
    prompt: string
  ) => {
    const newEntry: JournalEntry = {
      id: `family-${Date.now()}`,
      date: new Date().toISOString(),
      type: "reflection",
      title: title.slice(0, 200),
      content: content.slice(0, 8000),
      application: prompt.slice(0, 600),
      tag: "Gia đình",
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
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
    tag?: string,
    options?: { type?: JournalEntryType; refCode?: string; suttaId?: string }
  ) => {
    const newEntry: JournalEntry = {
      id: `${options?.type === "quote" ? "quote" : "note"}-${Date.now()}`,
      date: new Date().toISOString(),
      type: options?.type || "reflection",
      title,
      content,
      application: application || undefined,
      tag: tag || undefined,
      refCode: options?.refCode?.trim() || undefined,
      suttaId: options?.suttaId || undefined,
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

  const handleSaveSelectionNote = (payload: {
    title: string;
    content: string;
    note: string;
    tag?: string;
    suttaId?: string;
    refCode?: string;
  }) => {
    const trimmedContent = payload.content.trim();
    if (!trimmedContent) return;
    const newEntry: JournalEntry = {
      id: `quote-sel-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      date: new Date().toISOString(),
      type: "quote",
      title: payload.title.trim().slice(0, 200) || "Ghi chú cá nhân",
      content: trimmedContent.slice(0, 8000),
      application: payload.note.trim() ? payload.note.trim().slice(0, 600) : undefined,
      tag: payload.tag?.trim() ? payload.tag.trim().slice(0, 60) : undefined,
      suttaId: payload.suttaId,
      refCode: payload.refCode,
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleAddCustomTerm = (term: GlossaryTerm) => {
    setProgress((prev) => ({
      ...prev,
      customTerms: [term, ...(prev.customTerms || [])].slice(0, 200),
    }));
  };

  const handleDeleteCustomTerm = (termId: string) => {
    setProgress((prev) => ({
      ...prev,
      customTerms: (prev.customTerms || []).filter((t) => t.id !== termId),
    }));
  };

  const handleUpdateCustomTerm = (updated: GlossaryTerm) => {
    setProgress((prev) => ({
      ...prev,
      customTerms: (prev.customTerms || []).map((t) =>
        t.id === updated.id ? updated : t
      ),
    }));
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

  const handleSaveGuideQuote = (title: string, content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    const newEntry: JournalEntry = {
      id: `quote-guide-${Date.now()}`,
      date: new Date().toISOString(),
      type: "quote",
      title: title.slice(0, 200),
      content: trimmed.slice(0, 8000),
      tag: "Học 1:1",
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
  };

  const handleToggleFavoritePodcast = (lessonId: string) => {
    const cur = progress.favoritePodcastIds || [];
    const exists = cur.includes(lessonId);
    const next = exists
      ? cur.filter((id) => id !== lessonId)
      : [lessonId, ...cur].slice(0, 50);
    setProgress((prev) => ({ ...prev, favoritePodcastIds: next }));
    void pushPrefsUpdate({ favoritePodcastIds: next });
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

  const handleSaveGuideSession = async (session: GuideSession) => {
    const cleanMessages: GuideSessionMessage[] = session.messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content.slice(0, 4000),
      mode: m.mode,
      ...(m.passage ? { passage: m.passage.slice(0, 1200) } : {}),
    }));

    const cleanTag =
      typeof session.tag === "string" && session.tag.trim()
        ? session.tag.trim().slice(0, 60)
        : undefined;

    const sanitized: GuideSession = {
      id: session.id,
      title: (session.title || "Cuộc trò chuyện cùng Thầy").slice(0, 160),
      mode: session.mode,
      ...(cleanTag ? { tag: cleanTag } : {}),
      messages: cleanMessages,
      updatedAt: (session.updatedAt || new Date().toISOString()).slice(0, 40),
    };

    setProgress((prev) => {
      const rest = prev.guideSessions.filter((s) => s.id !== sanitized.id);
      return {
        ...prev,
        guideSessions: [sanitized, ...rest].slice(0, 20),
      };
    });

    if (uid && cloudInitializedRef.current) {
      const safeId = sanitized.id.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
      const path = `users/${uid}/guideSessions`;
      const ref = doc(db, path, safeId);

      // Keep messagesJson safely under Firestore 24,000-character limit
      let kept = cleanMessages.slice(-20);
      let messagesJson = JSON.stringify(kept);
      while (messagesJson.length > 23500 && kept.length > 1) {
        kept = kept.slice(1);
        messagesJson = JSON.stringify(kept);
      }
      if (messagesJson.length > 23500) {
        messagesJson = JSON.stringify([
          { ...kept[0], content: kept[0].content.slice(0, 8000) },
        ]);
      }

      try {
        const existing = await getDoc(ref);
        if (existing.exists()) {
          await updateDoc(ref, {
            title: sanitized.title,
            mode: sanitized.mode,
            tag: cleanTag ?? "",
            messagesJson,
            updatedAt: sanitized.updatedAt,
          });
        } else {
          const payload: Record<string, unknown> = {
            ownerId: uid,
            title: sanitized.title,
            mode: sanitized.mode,
            messagesJson,
            updatedAt: sanitized.updatedAt,
            createdAt: serverTimestamp(),
          };
          if (cleanTag) payload.tag = cleanTag;
          await setDoc(ref, payload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${safeId}`);
      }
    }
  };

  const handleDeleteGuideSession = async (sessionId: string) => {
    setProgress((prev) => ({
      ...prev,
      guideSessions: prev.guideSessions.filter((s) => s.id !== sessionId),
    }));
    if (uid && cloudInitializedRef.current) {
      const safeId = sessionId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
      const path = `users/${uid}/guideSessions/${safeId}`;
      try {
        await deleteDoc(doc(db, "users", uid, "guideSessions", safeId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const handleCreateCustomCard = async (card: CustomFlashcard) => {
    const sanitized: CustomFlashcard = {
      id: card.id,
      front: card.front.trim().slice(0, 200),
      back: card.back.trim().slice(0, 1200),
      hint: card.hint?.trim() ? card.hint.trim().slice(0, 200) : undefined,
      date: (card.date || new Date().toISOString()).slice(0, 40),
    };
    if (!sanitized.front || !sanitized.back) return;

    setProgress((prev) => ({
      ...prev,
      customCards: [sanitized, ...prev.customCards].slice(0, 80),
    }));

    if (uid && cloudInitializedRef.current) {
      const safeId = sanitized.id.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
      const path = `users/${uid}/customCards`;
      const payload: Record<string, unknown> = {
        ownerId: uid,
        front: sanitized.front,
        back: sanitized.back,
        date: sanitized.date,
        createdAt: serverTimestamp(),
      };
      if (sanitized.hint) payload.hint = sanitized.hint;
      try {
        await setDoc(doc(db, path, safeId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `${path}/${safeId}`);
      }
    }
  };

  const handleDeleteCustomCard = async (cardId: string) => {
    setProgress((prev) => ({
      ...prev,
      customCards: prev.customCards.filter((c) => c.id !== cardId),
    }));
    if (uid && cloudInitializedRef.current) {
      const safeId = cardId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 120);
      const path = `users/${uid}/customCards/${safeId}`;
      try {
        await deleteDoc(doc(db, "users", uid, "customCards", safeId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  };

  const handleLogQuickCalm = () => {
    const newEntry: JournalEntry = {
      id: `calm-${Date.now()}`,
      date: new Date().toISOString(),
      type: "quick",
      title: "Thở chậm 3 phút (4 · 4 · 6)",
      content: "Dành 3 phút dừng lại, theo dõi hơi thở chậm để hạ nhiệt cảm xúc.",
    };
    setProgress((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    void pushJournalCreate(newEntry);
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

    const mergedFavorites = Array.from(
      new Set([
        ...(prev.favoritePodcastIds || []),
        ...(Array.isArray(incoming.favoritePodcastIds)
          ? incoming.favoritePodcastIds.filter(
              (id): id is string => typeof id === "string"
            )
          : []),
      ])
    ).slice(0, 50);

    const existingIds = new Set(prev.journalEntries.map((e) => e.id));
    const newEntries = Array.isArray(incoming.journalEntries)
      ? incoming.journalEntries.filter((e) => e?.id && !existingIds.has(e.id))
      : [];

    const existingCardIds = new Set(prev.customCards.map((c) => c.id));
    const newCards = Array.isArray(incoming.customCards)
      ? incoming.customCards.filter(
          (c) => c?.id && c.front && c.back && !existingCardIds.has(c.id)
        )
      : [];

    const existingCustomTermIds = new Set(
      (prev.customTerms || []).map((t) => t.id)
    );
    const newCustomTerms = Array.isArray(incoming.customTerms)
      ? incoming.customTerms.filter(
          (t) => t?.id && t.termVi && !existingCustomTermIds.has(t.id)
        )
      : [];

    const existingMoodKeys = new Set(prev.moodLogs.map((m) => m.dateKey));
    const newMoods = Array.isArray(incoming.moodLogs)
      ? incoming.moodLogs.filter(
          (m) => m?.dateKey && m.mood && !existingMoodKeys.has(m.dateKey)
        )
      : [];

    const mergedLessonNotes = { ...prev.lessonNotes };
    const newNoteIds: string[] = [];
    if (incoming.lessonNotes && typeof incoming.lessonNotes === "object") {
      Object.entries(incoming.lessonNotes).forEach(([lessonId, noteVal]) => {
        if (!mergedLessonNotes[lessonId] && noteVal && typeof noteVal === "object") {
          mergedLessonNotes[lessonId] = {
            highlights: Array.isArray(noteVal.highlights)
              ? noteVal.highlights.filter((x): x is string => typeof x === "string")
              : [],
            notes:
              noteVal.notes && typeof noteVal.notes === "object"
                ? noteVal.notes
                : {},
          };
          newNoteIds.push(lessonId);
        }
      });
    }

    const nextReadingPrefs: ReadingPreferences = incoming.readingPrefs
      ? {
          fontFamily:
            incoming.readingPrefs.fontFamily === "sans" ? "sans" : "serif",
          lineHeight:
            incoming.readingPrefs.lineHeight === "snug" ||
            incoming.readingPrefs.lineHeight === "spacious"
              ? incoming.readingPrefs.lineHeight
              : "relaxed",
          maxWidth:
            incoming.readingPrefs.maxWidth === "narrow" ||
            incoming.readingPrefs.maxWidth === "wide"
              ? incoming.readingPrefs.maxWidth
              : "medium",
          autoSepiaEvening: Boolean(incoming.readingPrefs.autoSepiaEvening),
          accentColor:
            incoming.readingPrefs.accentColor === "bronze" ||
            incoming.readingPrefs.accentColor === "ink"
              ? incoming.readingPrefs.accentColor
              : prev.readingPrefs.accentColor || "forest",
          autoSystemDark:
            typeof incoming.readingPrefs.autoSystemDark === "boolean"
              ? incoming.readingPrefs.autoSystemDark
              : Boolean(prev.readingPrefs.autoSystemDark),
        }
      : prev.readingPrefs;

    setProgress({
      ...prev,
      completedSuttaIds: mergedCompleted,
      savedTermIds: mergedTerms,
      flashcardMasteredIds: mergedMastered,
      favoritePodcastIds: mergedFavorites,
      lessonNotes: mergedLessonNotes,
      readingPrefs: nextReadingPrefs,
      journalEntries: [...newEntries, ...prev.journalEntries],
      customCards: [...newCards, ...prev.customCards].slice(0, 80),
      customTerms: [...newCustomTerms, ...(prev.customTerms || [])].slice(0, 200),
      moodLogs: [...newMoods, ...prev.moodLogs]
        .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        .slice(0, 60),
    });

    void pushPrefsUpdate({
      completedSuttaIds: mergedCompleted,
      savedTermIds: mergedTerms,
      flashcardMasteredIds: mergedMastered,
      favoritePodcastIds: mergedFavorites,
      readingFont: nextReadingPrefs.fontFamily,
      readingLeading: nextReadingPrefs.lineHeight,
      readingWidth: nextReadingPrefs.maxWidth,
      autoSepiaEvening: nextReadingPrefs.autoSepiaEvening,
    });
    newEntries.slice(0, 20).forEach((entry) => {
      void pushJournalCreate(entry);
    });
    newCards.slice(0, 20).forEach((card) => {
      void handleCreateCustomCard(card);
    });
    newNoteIds.slice(0, 20).forEach((lessonId) => {
      void handleSaveLessonNote(lessonId, mergedLessonNotes[lessonId]);
    });
    newMoods.slice(0, 20).forEach((moodLog) => {
      if (uid && cloudInitializedRef.current) {
        const ref = doc(db, "users", uid, "moodLogs", moodLog.dateKey);
        const payload: Record<string, unknown> = {
          ownerId: uid,
          dateKey: moodLog.dateKey,
          mood: moodLog.mood,
          updatedAt: serverTimestamp(),
        };
        if (moodLog.note) payload.note = moodLog.note.slice(0, 300);
        void setDoc(ref, payload).catch((error) => {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `users/${uid}/moodLogs/${moodLog.dateKey}`
          );
        });
      }
    });
  };

  const handleAskTeacherFromLesson = (prompt: string) => {
    setActiveLesson(null);
    setGuidePrefill(prompt);
    setActiveTab("guide");
    scrollTop();
  };

  const hideChrome = Boolean(activeLesson && focusMode);
  const isSplitHome = !activeLesson && activeTab === "home";

  return (
    <div
      className={`min-h-screen flex flex-col md:flex-row bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] ${
        hideChrome
          ? podcastQueue
            ? "pb-28"
            : ""
          : podcastQueue
          ? "pb-[calc(11.5rem+env(safe-area-inset-bottom))] md:pb-24"
          : "pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
      }`}
    >
      {!hideChrome && (
        <>
          <SidebarNav
            activeTab={activeTab}
            completedCount={progress.completedSuttaIds.length}
            savedTermCount={progress.savedTermIds.length}
            customTermCount={(progress.customTerms || []).length}
            journalCount={progress.journalEntries.length}
            themeMode={progress.themeMode}
            fontSize={progress.fontSize}
            userEmail={user?.email ?? null}
            syncStatus={syncStatus}
            onNavigate={handleNavigate}
            onOpenSearch={() => setShowSearch(true)}
            onOpenQuickCalm={() => setShowQuickCalm(true)}
            onOpenBell={() => setShowBell(true)}
            onOpenComfort={() => setShowComfort(true)}
            onCycleTheme={handleCycleTheme}
            onToggleFontSize={handleToggleFontSize}
            onSignIn={() => void handleSignIn()}
            hasActivePageFilter={Boolean(
              !activeLesson && pageSearchQueries[activeTab]?.trim()
            )}
          />
          <Header
            activeTab={activeTab}
            onNavigate={handleNavigate}
            onOpenSearch={() => setShowSearch(true)}
          />
        </>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <main
          className={
            isSplitHome
              ? "flex-1 w-full min-w-0"
              : "flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10"
          }
        >
        {activeLesson ? (
          <SuttaReader
            lesson={activeLesson}
            isCompleted={progress.completedSuttaIds.includes(activeLesson.id)}
            fontSize={progress.fontSize}
            readingPrefs={progress.readingPrefs}
            initialResumePct={
              progress.lastReading?.lessonId === activeLesson.id
                ? progress.lastReading.scrollPct
                : undefined
            }
            focusMode={focusMode}
            savedTermIds={progress.savedTermIds}
            lessonNote={
              progress.lessonNotes[activeLesson.id] || {
                highlights: [],
                notes: {},
              }
            }
            savedPassageNotes={progress.journalEntries
              .filter(
                (e) => e.type === "quote" && e.suttaId === activeLesson.id
              )
              .map((e) => ({
                id: e.id,
                snippet: e.content,
                title: e.title,
                note: e.application,
                date: e.date,
              }))}
            onOpenJournal={() => handleNavigate("journal")}
            onToggleFontSize={handleToggleFontSize}
            onToggleFocusMode={() => setFocusMode((f) => !f)}
            onToggleSaveTerm={handleToggleSaveTerm}
            onSaveLessonNote={(lessonId, next) =>
              void handleSaveLessonNote(lessonId, next)
            }
            onSaveQuote={handleSaveQuote}
            onCompleteLesson={handleCompleteLesson}
            onUpdateResume={(id, pct) => void handleUpdateResume(id, pct)}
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
            onOpenSearch={() => setShowSearch(true)}
            onNavigate={handleNavigate}
            onOpenTheme={handleOpenTheme}
            externalQuery={pageSearchQueries.home || ""}
            onClearExternalQuery={() =>
              setPageSearchQueries((prev) => ({ ...prev, home: "" }))
            }
          />
        ) : activeTab === "library" ? (
          <LibraryView
            completedIds={progress.completedSuttaIds}
            favoritePodcastIds={progress.favoritePodcastIds}
            initialTheme={libraryTheme}
            onOpenLesson={handleOpenLesson}
            onStartPodcast={(playlist, startIndex) =>
              setPodcastQueue({ playlist, startIndex })
            }
            onToggleFavoritePodcast={handleToggleFavoritePodcast}
            onSaveFamilyNote={handleSaveFamilyNote}
            externalQuery={pageSearchQueries.library || ""}
            onClearExternalQuery={() =>
              setPageSearchQueries((prev) => ({ ...prev, library: "" }))
            }
          />
        ) : activeTab === "guide" ? (
          <GuideView
            defaultLevel={progress.selectedLevel}
            prefillPrompt={guidePrefill}
            sessions={progress.guideSessions}
            onConsumePrefill={() => setGuidePrefill("")}
            onSaveToJournal={handleSaveGuideReply}
            onSaveQuote={handleSaveGuideQuote}
            onSaveSession={(s) => void handleSaveGuideSession(s)}
            onDeleteSession={(id) => void handleDeleteGuideSession(id)}
            onCreateCustomCard={(c) => void handleCreateCustomCard(c)}
            externalQuery={pageSearchQueries.guide || ""}
            onClearExternalQuery={() =>
              setPageSearchQueries((prev) => ({ ...prev, guide: "" }))
            }
            pendingSessionId={pendingGuideSessionId}
            onConsumePendingSession={() => setPendingGuideSessionId(null)}
          />
        ) : activeTab === "glossary" ? (
          <GlossaryView
            savedTermIds={progress.savedTermIds}
            customTerms={progress.customTerms || []}
            onToggleSaveTerm={handleToggleSaveTerm}
            onUpdateCustomTerm={handleUpdateCustomTerm}
            onDeleteCustomTerm={handleDeleteCustomTerm}
            onOpenLesson={handleOpenLesson}
            externalQuery={pageSearchQueries.glossary || ""}
            onClearExternalQuery={() =>
              setPageSearchQueries((prev) => ({ ...prev, glossary: "" }))
            }
          />
        ) : activeTab === "quiz" ? (
          <ReviewHubView
            completedSuttaIds={progress.completedSuttaIds}
            savedTermIds={progress.savedTermIds}
            customTerms={progress.customTerms || []}
            flashcardMasteredIds={progress.flashcardMasteredIds}
            customCards={progress.customCards}
            attempts={progress.quizAttempts}
            onRecordAttempt={(a) => void handleRecordQuizAttempt(a)}
            onToggleMastered={handleToggleMastered}
            onDeleteCustomCard={(id) => void handleDeleteCustomCard(id)}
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
            onSaveLessonNote={(lessonId, note) =>
              void handleSaveLessonNote(lessonId, note)
            }
            onSaveMood={(mood, note) => void handleSaveMood(mood, note)}
            onCreateCustomCard={(c) => void handleCreateCustomCard(c)}
            onOpenLesson={handleOpenLesson}
            externalQuery={pageSearchQueries.journal || ""}
            onClearExternalQuery={() =>
              setPageSearchQueries((prev) => ({ ...prev, journal: "" }))
            }
          />
        )}
        </main>

        {!hideChrome && (
          <Footer
            themeMode={progress.themeMode}
            fontSize={progress.fontSize}
            onCycleTheme={handleCycleTheme}
            onToggleFontSize={handleToggleFontSize}
            onOpenComfort={() => setShowComfort(true)}
            onOpenSearch={() => setShowSearch(true)}
            onNavigate={handleNavigate}
          />
        )}
      </div>

      {showComfort && (
        <ReadingComfortModal
          themeMode={progress.themeMode}
          prefs={progress.readingPrefs}
          fontSize={progress.fontSize}
          onChangeTheme={handleChangeTheme}
          onChangePrefs={handleChangeReadingPrefs}
          onToggleFontSize={handleToggleFontSize}
          onClose={() => setShowComfort(false)}
        />
      )}

      {showSearch && (
        <GlobalSearchModal
          journalEntries={progress.journalEntries}
          guideSessions={progress.guideSessions}
          activeTab={activeTab}
          activeLesson={activeLesson}
          currentPageQuery={pageSearchQueries[activeTab] || ""}
          onApplyPageQuery={(q) =>
            setPageSearchQueries((prev) => ({ ...prev, [activeTab]: q }))
          }
          onSelectGuideSession={(sessionId) => {
            setActiveLesson(null);
            setActiveTab("guide");
            setPendingGuideSessionId(sessionId);
          }}
          onClose={() => setShowSearch(false)}
          onOpenLesson={handleOpenLesson}
          onNavigate={handleNavigate}
        />
      )}

      {showQuickCalm && (
        <QuickCalmModal
          onClose={() => setShowQuickCalm(false)}
          onLogDone={handleLogQuickCalm}
        />
      )}

      {showBell && (
        <MeditationBellModal
          onClose={() => setShowBell(false)}
          onLogSession={handleLogMeditation}
        />
      )}

      {podcastQueue && (
        <PodcastPlayerBar
          playlist={podcastQueue.playlist}
          startIndex={podcastQueue.startIndex}
          favoriteIds={progress.favoritePodcastIds}
          hasBottomNav={!hideChrome}
          onToggleFavorite={handleToggleFavoritePodcast}
          onClose={() => setPodcastQueue(null)}
          onOpenLesson={handleOpenLesson}
        />
      )}

      {!hideChrome && (
        <BottomNav
          activeTab={activeTab}
          hidden={Boolean(activeLesson && hideBottomNav)}
          onNavigate={handleNavigate}
        />
      )}

      <GlobalSelectionAnnotator
        activeTab={activeTab}
        activeLesson={activeLesson}
        savedTermIds={progress.savedTermIds}
        customTerms={progress.customTerms || []}
        hasBottomChrome={!hideChrome}
        onSaveJournalNote={handleSaveSelectionNote}
        onToggleSaveTerm={handleToggleSaveTerm}
        onAddCustomTerm={handleAddCustomTerm}
        onNavigate={handleNavigate}
      />

      <OfflineIndicator />
    </div>
  );
}
