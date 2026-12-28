import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpDown,
  Bell,
  Check,
  ChevronDown,
  Cloud,
  Download,
  Feather,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  ListFilter,
  LogOut,
  Mail,
  NotebookPen,
  Pencil,
  Plus,
  Printer,
  Quote,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { WEEKEND_REFLECTIONS } from "../data/focusPaths";
import { SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import {
  CustomFlashcard,
  GlossaryTerm,
  JournalEntry,
  JournalEntryType,
  LessonMarginNote,
  MoodType,
  SuttaLesson,
  UserProgress,
} from "../types/dharma";
import { exportProgressJson, formatViTime } from "../utils/storage";
import { exportJournalMarkdown } from "../utils/exportMarkdown";
import { normalizeVi } from "../utils/localNotebook";
import {
  detectRelatedGlossaryTerms,
  detectRelatedSuttas,
} from "../utils/autoLink";
import { formatSolarLunarHeader, getLunarMilestoneInfo } from "../utils/lunarDate";
import { FreeWriteModal } from "./FreeWriteModal";
import { GeminiNotebookPanel } from "./GeminiNotebookPanel";
import { InteractiveGlossaryText } from "./InteractiveGlossaryText";
import { MarginNotesSection } from "./MarginNotesSection";
import { MoodCheckCard } from "./MoodCheckCard";
import { MonthlyLetterModal } from "./MonthlyLetterModal";
import { PrintableBookletModal } from "./PrintableBookletModal";
import { QuoteCardModal } from "./QuoteCardModal";
import { RichText } from "./RichText";
import { SearchableSelect } from "./SearchableSelect";
import { StudyGroupsView } from "./StudyGroupsView";
import { WeeklySummaryCardModal } from "./WeeklySummaryCardModal";

interface JournalViewProps {
  progress: UserProgress;
  uid: string | null;
  userEmail: string | null;
  userDisplayName: string | null;
  syncStatus: "local" | "syncing" | "synced" | "error";
  syncError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onImportProgress: (data: Partial<UserProgress>) => void;
  onAddEntry: (
    title: string,
    content: string,
    application: string,
    tag?: string,
    options?: { type?: JournalEntryType; refCode?: string; suttaId?: string }
  ) => void;
  onUpdateEntry: (
    id: string,
    patch: { title: string; content: string; application: string; tag: string }
  ) => void;
  onDeleteEntry: (id: string) => void;
  onSaveLessonNote?: (lessonId: string, note: LessonMarginNote) => void;
  onSaveMood: (mood: MoodType, note: string) => void;
  onCreateCustomCard?: (card: CustomFlashcard) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  externalQuery?: string;
  onClearExternalQuery?: () => void;
}

export function JournalView({
  progress,
  uid,
  userEmail,
  userDisplayName,
  syncStatus,
  syncError,
  onSignIn,
  onSignOut,
  onImportProgress,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onSaveLessonNote,
  onSaveMood,
  onCreateCustomCard,
  onOpenLesson,
  externalQuery = "",
  onClearExternalQuery,
}: JournalViewProps) {
  const [sectionTab, setSectionTab] = useState<"personal" | "groups">(
    "personal"
  );
  const [composerTab, setComposerTab] = useState<
    "mood" | "gratitude" | "reflection" | "quote" | "notebook"
  >("mood");
  const [archiveTab, setArchiveTab] = useState<
    "entries" | "margins" | "overview"
  >("entries");
  const [previewTermEntry, setPreviewTermEntry] = useState<{
    entryId: string;
    term: GlossaryTerm;
  } | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [application, setApplication] = useState("");
  const [tag, setTag] = useState("");

  // Scripture quote composer state
  const [quoteLessonId, setQuoteLessonId] = useState("");
  const [quoteLessonQuery, setQuoteLessonQuery] = useState("");
  const [quoteLessonOpen, setQuoteLessonOpen] = useState(false);
  const [quoteLessonActiveIdx, setQuoteLessonActiveIdx] = useState(0);
  const [quoteTitle, setQuoteTitle] = useState("");
  const [quoteRefCode, setQuoteRefCode] = useState("");
  const [quoteTag, setQuoteTag] = useState("");
  const [quoteText, setQuoteText] = useState("");
  const [quoteNote, setQuoteNote] = useState("");
  const [quoteSaved, setQuoteSaved] = useState(false);

  const [filterType, setFilterType] = useState<"all" | JournalEntry["type"]>(
    "all"
  );
  const [localQuery, setLocalQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const searchQuery = localQuery.trim() || externalQuery;
  const [summaryWindow, setSummaryWindow] = useState<"week" | "month">("week");
  const [promptIndex, setPromptIndex] = useState(() =>
    Math.floor(Date.now() / (7 * 86_400_000)) % WEEKEND_REFLECTIONS.length
  );
  const [pinnedNotebookSource, setPinnedNotebookSource] = useState<
    string | null
  >(null);

  // Inline entry editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editApplication, setEditApplication] = useState("");
  const [editTag, setEditTag] = useState("");

  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [showLetter, setShowLetter] = useState(false);
  const [showWeeklyCard, setShowWeeklyCard] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [showFreeWrite, setShowFreeWrite] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [gratitudeText, setGratitudeText] = useState("");
  const [gratitudeSaved, setGratitudeSaved] = useState(false);
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [activeQuoteCard, setActiveQuoteCard] = useState<JournalEntry | null>(
    null
  );
  const [recentlyCardedId, setRecentlyCardedId] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const composerCardRef = useRef<HTMLElement | null>(null);
  const quoteLessonRef = useRef<HTMLDivElement | null>(null);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const [todayLabel, setTodayLabel] = useState(() =>
    formatSolarLunarHeader(new Date())
  );
  const [lunarMilestone, setLunarMilestone] = useState(() =>
    getLunarMilestoneInfo(new Date())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      const next = formatSolarLunarHeader(now);
      setTodayLabel((cur) => (cur === next ? cur : next));
      const nextMilestone = getLunarMilestoneInfo(now);
      setLunarMilestone((cur) =>
        cur.label === nextMilestone.label && cur.isToday === nextMilestone.isToday
          ? cur
          : nextMilestone
      );
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toolsOpen) return;
    const onDown = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setToolsOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [toolsOpen]);

  useEffect(() => {
    if (!quoteLessonOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        quoteLessonRef.current &&
        !quoteLessonRef.current.contains(e.target as Node)
      ) {
        setQuoteLessonOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuoteLessonOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [quoteLessonOpen]);

  const completedLessons = SUTTA_LESSONS.filter((s) =>
    progress.completedSuttaIds.includes(s.id)
  );

  // Gentle non-guilt summary counts for last 7 / 30 days
  const summaryStats = useMemo(() => {
    const days = summaryWindow === "week" ? 7 : 30;
    const cutoff = Date.now() - days * 86_400_000;
    const recent = progress.journalEntries.filter((e) => {
      const t = Date.parse(e.date);
      return Number.isFinite(t) && t >= cutoff;
    });
    return {
      totalNotes: recent.length,
      quotes: recent.filter((e) => e.type === "quote").length,
      quickPractices: recent.filter((e) => e.type === "quick").length,
      lessonsLogged: recent.filter((e) => e.type === "lesson").length,
    };
  }, [progress.journalEntries, summaryWindow]);

  // Meditation bell session history derived from journal entries (no duplicated storage)
  const bellHistory = useMemo(() => {
    const sessions = progress.journalEntries.filter(
      (e) => e.id.startsWith("bell-") || e.tag === "Ngồi yên"
    );
    const totalMinutes = sessions.reduce((sum, e) => {
      const m = e.title.match(/(\d+)\s*phút/);
      return sum + (m ? Number(m[1]) : 5);
    }, 0);
    return {
      sessions,
      totalMinutes,
    };
  }, [progress.journalEntries]);

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    progress.journalEntries.forEach((e) => {
      if (filterType !== "all" && e.type !== filterType) return;
      const t = e.tag?.trim();
      if (t) counts.set(t, (counts.get(t) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
  }, [progress.journalEntries, filterType]);

  const marginNotesCount = useMemo(() => {
    return Object.values(progress.lessonNotes).reduce((sum, mn) => {
      const hCount = mn?.highlights?.filter((h) => h.trim()).length || 0;
      const nCount = Object.values(mn?.notes || {}).filter((n) =>
        n?.trim()
      ).length;
      return sum + hCount + nCount;
    }, 0);
  }, [progress.lessonNotes]);

  const [mobileEntryFilterOpen, setMobileEntryFilterOpen] = useState(false);

  useEffect(() => {
    if (!mobileEntryFilterOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileEntryFilterOpen]);

  const entryTypeCounts = useMemo(() => {
    const counts: Record<"all" | NonNullable<JournalEntry["type"]>, number> = {
      all: progress.journalEntries.length,
      quote: 0,
      reflection: 0,
      lesson: 0,
      quick: 0,
      guide: 0,
    };
    for (const e of progress.journalEntries) {
      if (e.type && e.type in counts) {
        counts[e.type as NonNullable<JournalEntry["type"]>] += 1;
      }
    }
    return counts;
  }, [progress.journalEntries]);

  const mobileEntryFilterCount =
    (filterType !== "all" ? 1 : 0) + (tagFilter !== "all" ? 1 : 0);

  const entryFilterLabels: Record<string, string> = {
    all: "Tất cả",
    quote: "Trích dẫn",
    reflection: "Tự ghi",
    lesson: "Bài kinh",
    quick: "5 phút",
    guide: "Học 1:1",
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = progress.journalEntries.filter((e) => {
      if (filterType !== "all" && e.type !== filterType) return false;
      if (tagFilter !== "all" && (e.tag?.trim() || "") !== tagFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        (e.application || "").toLowerCase().includes(q) ||
        (e.tag || "").toLowerCase().includes(q) ||
        (e.refCode || "").toLowerCase().includes(q)
      );
    });
    if (sortOrder === "oldest") {
      return [...list].sort(
        (a, b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0)
      );
    }
    return [...list].sort(
      (a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)
    );
  }, [progress.journalEntries, filterType, tagFilter, searchQuery, sortOrder]);

  const handleSaveGratitude = () => {
    const clean = gratitudeText.trim();
    if (!clean) return;
    onAddEntry("Điều mình biết ơn hôm nay", clean, "", "Biết ơn");
    setGratitudeText("");
    setGratitudeSaved(true);
    window.setTimeout(() => setGratitudeSaved(false), 2600);
  };

  const filteredQuoteLessons = useMemo(() => {
    const qNorm = normalizeVi(quoteLessonQuery);
    if (!qNorm) return SUTTA_LESSONS;
    return SUTTA_LESSONS.filter((l) => {
      const hay = normalizeVi(`${l.refCode} ${l.title} ${l.themeName}`);
      return hay.includes(qNorm);
    });
  }, [quoteLessonQuery]);

  const handlePickQuoteLesson = (lessonId: string) => {
    setQuoteLessonId(lessonId);
    const lesson = SUTTA_LESSONS.find((l) => l.id === lessonId);
    if (!lesson) {
      setQuoteLessonQuery("");
      setQuoteLessonOpen(false);
      return;
    }
    setQuoteLessonQuery(`${lesson.refCode} · ${lesson.title}`);
    setQuoteLessonOpen(false);
    if (!quoteTitle.trim()) setQuoteTitle(`Trích dẫn: ${lesson.title}`);
    setQuoteRefCode(lesson.refCode);
    setQuoteTag(lesson.themeName);
  };

  const handleSaveQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = quoteText.trim();
    if (!cleanText) return;
    const lesson = SUTTA_LESSONS.find((l) => l.id === quoteLessonId);
    onAddEntry(
      quoteTitle.trim() ||
        (lesson ? `Trích dẫn: ${lesson.title}` : "Trích dẫn kinh điển"),
      cleanText,
      quoteNote.trim(),
      quoteTag.trim() || lesson?.themeName || "Trích dẫn",
      {
        type: "quote",
        refCode: quoteRefCode.trim() || lesson?.refCode || undefined,
        suttaId: lesson?.id,
      }
    );
    setQuoteLessonId("");
    setQuoteLessonQuery("");
    setQuoteLessonOpen(false);
    setQuoteTitle("");
    setQuoteRefCode("");
    setQuoteTag("");
    setQuoteText("");
    setQuoteNote("");
    setQuoteSaved(true);
    setArchiveTab("entries");
    window.setTimeout(() => setQuoteSaved(false), 2400);
  };

  const handlePinToNotebook = (sourceId: string) => {
    setPinnedNotebookSource(sourceId);
    setComposerTab("notebook");
    window.setTimeout(() => {
      composerCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 40);
  };

  const currentPrompt = WEEKEND_REFLECTIONS[promptIndex % WEEKEND_REFLECTIONS.length];

  const handleUsePrompt = () => {
    setComposerTab("reflection");
    setTitle("Tự soi nhẹ cuối tuần");
    setContent(`${currentPrompt}\n\n`);
    setTag("Cuối tuần");
    window.setTimeout(() => {
      composerRef.current?.focus();
      composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 40);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddEntry(
      title.trim() || "Ghi chép tu học hôm nay",
      content.trim(),
      application.trim(),
      tag.trim() || undefined
    );
    setTitle("");
    setContent("");
    setApplication("");
    setTag("");
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setEditTitle(entry.title);
    setEditContent(entry.content);
    setEditApplication(entry.application || "");
    setEditTag(entry.tag || "");
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editContent.trim()) return;
    onUpdateEntry(id, {
      title: editTitle.trim().slice(0, 200),
      content: editContent.trim().slice(0, 8000),
      application: editApplication.trim().slice(0, 600),
      tag: editTag.trim().slice(0, 60),
    });
    setEditingId(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportNotice(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<UserProgress>;
      if (!parsed || typeof parsed !== "object") {
        setImportNotice("Tệp sao lưu chưa đúng định dạng.");
        return;
      }
      onImportProgress(parsed);
      setImportNotice("Đã nhập lại dữ liệu sổ tay thành công.");
    } catch {
      setImportNotice("Không thể đọc tệp JSON sao lưu này.");
    }
  };

  return (
    <div className="space-y-5 pt-5 sm:pt-7 pb-24 sm:pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3">
        <div className="space-y-1 min-w-0">
          <h1 className="font-serif text-[22px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight">
            Sổ tay học Pháp
          </h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-y-0.5 gap-x-2 text-[11.5px] sm:text-xs font-mono tabular-nums min-w-0">
            <span className="text-[#868178] whitespace-nowrap">
              {progress.journalEntries.length} trang · {marginNotesCount} ghi chú lề · {completedLessons.length}/{SUTTA_LESSONS.length} bài
            </span>
            <span
              className="hidden sm:inline text-[#d5cec2] dark:text-[#343934] shrink-0"
              aria-hidden="true"
            >
              ·
            </span>
            <div className="flex items-center gap-2 min-w-0 whitespace-nowrap">
              <span className="text-[#5c5952] dark:text-[#b4b0a8]">
                {todayLabel}
              </span>
              <span
                title={lunarMilestone.title}
                className={`shrink-0 ${
                  lunarMilestone.isToday
                    ? "font-medium text-[#8b2635] dark:text-[#e07b87]"
                    : "text-[#8a6a33] dark:text-[#c9a96e]"
                }`}
              >
                {lunarMilestone.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto shrink-0">
          {/* Segmented tab switcher */}
          <div
            role="tablist"
            aria-label="Chọn khu vực Sổ tay"
            className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sectionTab === "personal"}
              onClick={() => setSectionTab("personal")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sectionTab === "personal"
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              Sổ cá nhân
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sectionTab === "groups"}
              onClick={() => setSectionTab("groups")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sectionTab === "groups"
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              Nhóm học
            </button>
          </div>

          {sectionTab === "personal" && (
            <div className="relative" ref={toolsRef}>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
                aria-hidden="true"
              />
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={toolsOpen}
                aria-label="Công cụ"
                title="Công cụ"
                onClick={() => setToolsOpen((o) => !o)}
                className="inline-flex items-center gap-1 h-[34px] px-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] text-xs font-medium text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] max-h-[75vh] overflow-y-auto scroll-thin rounded-xl border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] shadow-lg py-1.5 z-30"
                >
                  <div className="px-3.5 py-2.5 space-y-2 border-b border-[#e4dfd6] dark:border-[#343934] mb-1 bg-[#f4f7f5]/70 dark:bg-[#1a221e]/70 -mt-1.5 rounded-t-xl">
                    <div className="flex items-start gap-2 text-[11.5px] leading-snug">
                      <Cloud className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        {userEmail ? (
                          <>
                            <p className="font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                              {syncStatus === "syncing"
                                ? "Đang đồng bộ..."
                                : syncStatus === "error"
                                ? "Tạm gián đoạn"
                                : "Đã đồng bộ"}
                            </p>
                            <p className="text-[#1e1d1a] dark:text-[#ece8e1] truncate no-justify">
                              {userDisplayName || userEmail}
                            </p>
                            {userDisplayName && (
                              <p className="text-[11px] text-[#5c5952] dark:text-[#a8a49c] truncate no-justify">
                                {userEmail}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-[#5c5952] dark:text-[#a8a49c] no-justify">
                            Lưu trên máy · Đồng bộ qua Google
                          </p>
                        )}
                        {syncError && (
                          <p className="text-[11px] text-[#8b4531] dark:text-[#d88f7a] mt-0.5 no-justify">
                            {syncError}
                          </p>
                        )}
                      </div>
                    </div>

                    {userEmail ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setToolsOpen(false);
                          onSignOut();
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Đăng xuất</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setToolsOpen(false);
                          onSignIn();
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Cloud className="w-3.5 h-3.5" />
                        <span>Đăng nhập</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      setShowWeeklyCard(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                    <span>Thẻ tóm tắt tuần (PNG)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      setShowLetter(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                    <span>Thư cuối tháng</span>
                  </button>
                  <div className="my-1 border-t border-[#e4dfd6] dark:border-[#343934]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      setShowPrint(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#5c5952] dark:text-[#a5a097]" />
                    <span>In / Lưu PDF</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      exportJournalMarkdown(progress);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#5c5952] dark:text-[#a5a097]" />
                    <span>Xuất Markdown (.md)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      importRef.current?.click();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#5c5952] dark:text-[#a5a097]" />
                    <span>Nhập sao lưu (.json)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsOpen(false);
                      exportProgressJson(progress);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#5c5952] dark:text-[#a5a097]" />
                    <span>Sao lưu dữ liệu (.json)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {sectionTab === "groups" ? (
        <StudyGroupsView
          uid={uid}
          displayName={userDisplayName}
          journalEntries={progress.journalEntries}
          onSignIn={onSignIn}
          onOpenLesson={onOpenLesson}
        />
      ) : (
        <div className="space-y-3.5 sm:space-y-5">
          {importNotice && (
            <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              {importNotice}
            </p>
          )}

          {/* Unified Daily Check-in & Writing Studio */}
          <section
            ref={composerCardRef}
            className="p-4 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4 scroll-mt-20"
          >
            <div className="space-y-3 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] pb-3.5">
              <div className="flex items-center justify-between gap-3 min-w-0">
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                  Ghi chép hôm nay
                </h2>
                <button
                  type="button"
                  onClick={() => setShowFreeWrite(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#1f4a3c]/35 dark:border-[#89bda8]/40 bg-[#f4f7f5] dark:bg-[#1a221e] text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Viết tự do</span>
                  <span className="hidden sm:inline">Viết tự do 5 phút</span>
                </button>
              </div>

              <div
                role="tablist"
                aria-label="Chọn hình thức ghi chép hôm nay"
                className="grid grid-cols-5 sm:inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar"
              >
                {(
                  [
                    ["mood", "Cảm xúc"],
                    ["gratitude", "Biết ơn"],
                    ["reflection", "Điều học"],
                    ["quote", "Trích dẫn"],
                    ["notebook", "Tra cứu"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={composerTab === id}
                    onClick={() => setComposerTab(id)}
                    className={`px-1 sm:px-3 py-1.5 text-[11px] sm:text-xs tracking-[-0.01em] sm:tracking-normal font-medium rounded-md transition-colors whitespace-nowrap text-center cursor-pointer ${
                      composerTab === id
                        ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {composerTab === "mood" ? (
              <MoodCheckCard
                moodLogs={progress.moodLogs}
                onSaveMood={onSaveMood}
                embedded
              />
            ) : composerTab === "gratitude" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#5c5952] dark:text-[#9c9890] no-justify">
                    <Heart className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e] shrink-0" />
                    <span>Ghi lại một điều nhỏ khiến bạn thấy ấm lòng hoặc biết ơn hôm nay.</span>
                  </p>
                  {gratitudeSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      <Check className="w-3.5 h-3.5" /> Đã lưu
                    </span>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={gratitudeText}
                    onChange={(e) => setGratitudeText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveGratitude();
                      }
                    }}
                    maxLength={300}
                    placeholder="Hôm nay mình thấy biết ơn một điều nhỏ nào?..."
                    aria-label="Điều biết ơn hôm nay"
                    className="flex-1 min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveGratitude}
                    disabled={!gratitudeText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] disabled:opacity-50 text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Lưu biết ơn</span>
                  </button>
                </div>
              </div>
            ) : composerTab === "reflection" ? (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={200}
                    placeholder="Tiêu đề ngắn (vd: Dừng 3 giây trước khi nói)"
                    aria-label="Tiêu đề ghi chép"
                    className="sm:col-span-2 w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    maxLength={60}
                    placeholder="Chủ đề (vd: Gia đình)"
                    aria-label="Chủ đề ghi chép"
                    className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                </div>
                <textarea
                  ref={composerRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={8000}
                  rows={3}
                  placeholder="Hôm nay mình học được điều gì, hoặc đã quan sát thấy tâm mình phản ứng thế nào?"
                  aria-label="Nội dung ghi chép"
                  className="w-full p-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
                />
                <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
                  <input
                    type="text"
                    value={application}
                    onChange={(e) => setApplication(e.target.value)}
                    maxLength={600}
                    placeholder="Bước nhỏ muốn thử tiếp ngày mai (tùy chọn)"
                    aria-label="Ứng dụng tiếp theo"
                    className="flex-1 min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <button
                    type="submit"
                    disabled={!content.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Lưu vào Sổ tay</span>
                  </button>
                </div>
              </form>
            ) : composerTab === "quote" ? (
              <form onSubmit={handleSaveQuoteSubmit} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#5c5952] dark:text-[#9c9890] no-justify">
                    <Quote className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e] shrink-0" />
                    <span>Lưu lại một câu kinh hoặc lời dạy hay kèm mã nguồn và suy ngẫm riêng.</span>
                  </p>
                  {quoteSaved && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      <Check className="w-3.5 h-3.5" /> Đã lưu trích dẫn
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
                  <div className="sm:col-span-2 relative" ref={quoteLessonRef}>
                    <Search className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute left-3 top-[14px]" />
                    <input
                      type="text"
                      role="combobox"
                      aria-expanded={quoteLessonOpen}
                      aria-autocomplete="list"
                      aria-controls="quote-lesson-listbox"
                      aria-label="Tìm và liên kết bài kinh trong app"
                      value={quoteLessonQuery}
                      onFocus={() => setQuoteLessonOpen(true)}
                      onChange={(e) => {
                        setQuoteLessonQuery(e.target.value);
                        setQuoteLessonId("");
                        setQuoteLessonActiveIdx(0);
                        setQuoteLessonOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setQuoteLessonOpen(true);
                          setQuoteLessonActiveIdx((i) =>
                            Math.min(i + 1, Math.max(0, filteredQuoteLessons.length - 1))
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setQuoteLessonActiveIdx((i) => Math.max(0, i - 1));
                        } else if (
                          e.key === "Enter" &&
                          quoteLessonOpen &&
                          filteredQuoteLessons[quoteLessonActiveIdx]
                        ) {
                          e.preventDefault();
                          handlePickQuoteLesson(
                            filteredQuoteLessons[quoteLessonActiveIdx].id
                          );
                        } else if (e.key === "Escape") {
                          setQuoteLessonOpen(false);
                        }
                      }}
                      placeholder="Gõ để tìm bài kinh liên quan (tùy chọn)..."
                      className="w-full min-h-[42px] pl-9 pr-14 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-xs sm:text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                    />
                    <div className="absolute right-2.5 top-[11px] flex items-center gap-1">
                      {(quoteLessonQuery || quoteLessonId) && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuoteLessonId("");
                            setQuoteLessonQuery("");
                            setQuoteLessonActiveIdx(0);
                            setQuoteLessonOpen(true);
                          }}
                          aria-label="Xóa bài kinh đã chọn"
                          className="p-0.5 text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setQuoteLessonOpen((o) => !o)}
                        aria-label={quoteLessonOpen ? "Thu gọn danh sách bài kinh" : "Mở danh sách bài kinh"}
                        className="p-0.5 text-[#868178] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            quoteLessonOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {quoteLessonOpen && (
                      <div
                        id="quote-lesson-listbox"
                        role="listbox"
                        className="mt-1.5 rounded-lg border border-[#d8d1c5] dark:border-[#323833] bg-[#faf8f4] dark:bg-[#161816] shadow-sm max-h-56 overflow-y-auto overscroll-contain scroll-thin divide-y divide-[#e4dfd6]/70 dark:divide-[#262c27]"
                      >
                        {filteredQuoteLessons.length === 0 ? (
                          <p className="px-3.5 py-3 text-xs text-[#868178] text-center">
                            Không tìm thấy bài kinh khớp “{quoteLessonQuery.trim()}”.
                          </p>
                        ) : (
                          filteredQuoteLessons.map((l, idx) => {
                            const isSelected = quoteLessonId === l.id;
                            const isActive = idx === quoteLessonActiveIdx;
                            return (
                              <button
                                key={l.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setQuoteLessonActiveIdx(idx)}
                                onClick={() => handlePickQuoteLesson(l.id)}
                                className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8] font-medium"
                                    : isActive
                                    ? "bg-[#f2efe9] dark:bg-[#222723] text-[#1e1d1a] dark:text-[#ece8e1]"
                                    : "text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#222723]"
                                }`}
                              >
                                <span className="min-w-0 flex items-baseline gap-2">
                                  <span className="font-mono text-[11px] text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                                    {l.refCode}
                                  </span>
                                  <span className="truncate">{l.title}</span>
                                </span>
                                {isSelected && (
                                  <Check className="w-3.5 h-3.5 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={quoteRefCode}
                    onChange={(e) => setQuoteRefCode(e.target.value)}
                    maxLength={60}
                    placeholder="Mã nguồn (vd: Dhp 1-2)"
                    aria-label="Mã nguồn trích dẫn"
                    className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm font-mono text-[#1e1d1a] dark:text-[#ece8e1] placeholder:font-sans placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                </div>
                <textarea
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  maxLength={4000}
                  rows={2}
                  placeholder="Dán câu kinh hoặc đoạn trích bạn muốn giữ lại..."
                  aria-label="Nội dung trích dẫn kinh điển"
                  className="w-full p-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1] placeholder:not-italic placeholder:font-sans placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:items-center">
                  <input
                    type="text"
                    value={quoteTag}
                    onChange={(e) => setQuoteTag(e.target.value)}
                    maxLength={60}
                    placeholder="Bộ sưu tập / chủ đề"
                    aria-label="Bộ sưu tập trích dẫn"
                    className="w-full min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <input
                    type="text"
                    value={quoteNote}
                    onChange={(e) => setQuoteNote(e.target.value)}
                    maxLength={600}
                    placeholder="Ghi chú suy ngẫm cá nhân (tùy chọn)"
                    aria-label="Ghi chú cá nhân cho trích dẫn"
                    className="sm:col-span-2 w-full min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
                  <input
                    type="text"
                    value={quoteTitle}
                    onChange={(e) => setQuoteTitle(e.target.value)}
                    maxLength={160}
                    placeholder="Tiêu đề ngắn cho trích dẫn (tùy chọn)"
                    aria-label="Tiêu đề trích dẫn"
                    className="flex-1 min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                  />
                  <button
                    type="submit"
                    disabled={!quoteText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Lưu trích dẫn</span>
                  </button>
                </div>
              </form>
            ) : (
              <GeminiNotebookPanel
                journalEntries={progress.journalEntries}
                lessonNotes={progress.lessonNotes}
                pinnedSourceId={pinnedNotebookSource}
                onClearPinnedSource={() => setPinnedNotebookSource(null)}
                onSaveNote={(noteTitle, noteContent, noteTag) =>
                  onAddEntry(noteTitle, noteContent, "", noteTag)
                }
              />
            )}
          </section>

          {/* Archive Workspace: Saved Notes, Margin Notes & Overview */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
              <div
                role="tablist"
                aria-label="Chọn mục lưu trữ cá nhân"
                className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start max-w-full overflow-x-auto no-scrollbar"
              >
                {(
                  [
                    ["entries", `Ghi chép (${progress.journalEntries.length})`],
                    ["margins", `Ghi chú lề (${marginNotesCount})`],
                    ["overview", "Tổng quan"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={archiveTab === id}
                    onClick={() => setArchiveTab(id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      archiveTab === id
                        ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {archiveTab !== "overview" && (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-3.5 h-3.5 text-[#868178] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={localQuery}
                      onChange={(e) => setLocalQuery(e.target.value)}
                      placeholder={
                        archiveTab === "margins"
                          ? "Tìm trong tô sáng & ghi chú lề..."
                          : "Tìm ghi chép, câu kinh, mã nguồn..."
                      }
                      aria-label="Tìm kiếm trong sổ tay"
                      className="w-full h-9 pl-8 pr-8 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                    />
                    {(localQuery || externalQuery) && (
                      <button
                        type="button"
                        onClick={() => {
                          setLocalQuery("");
                          onClearExternalQuery?.();
                        }}
                        aria-label="Xóa từ khóa tìm kiếm"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {archiveTab === "entries" && (
                    <button
                      type="button"
                      onClick={() =>
                        setSortOrder((s) =>
                          s === "newest" ? "oldest" : "newest"
                        )
                      }
                      title="Đổi thứ tự sắp xếp theo thời gian"
                      className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs text-[#45423c] dark:text-[#c7c2b8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                      <span className="hidden sm:inline">
                        {sortOrder === "newest" ? "Mới nhất" : "Cũ nhất"}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {archiveTab === "overview" ? (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-7 p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        Nhịp học nhẹ nhàng
                      </h2>
                      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622]">
                        {(
                          [
                            ["week", "7 ngày qua"],
                            ["month", "30 ngày qua"],
                          ] as const
                        ).map(([val, lbl]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setSummaryWindow(val)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              summaryWindow === val
                                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                                : "text-[#5c5952] dark:text-[#a8a49c]"
                            }`}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] pt-4">
                      <div>
                        <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                          Trang ghi chép
                        </p>
                        <p className="mt-1 font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
                          {summaryStats.totalNotes}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                          Bài kinh ghi nhận
                        </p>
                        <p className="mt-1 font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
                          {summaryStats.lessonsLogged}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                          Thực tập 5 phút
                        </p>
                        <p className="mt-1 font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
                          {summaryStats.quickPractices}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                          Câu kinh đã lưu
                        </p>
                        <p className="mt-1 font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
                          {summaryStats.quotes}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f2efe9] dark:bg-[#1f2320] flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                        <Feather className="w-3.5 h-3.5" />
                        <span>Gợi ý tự soi cuối tuần</span>
                      </p>
                      <p className="font-serif text-lg leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] italic">
                        “{currentPrompt}”
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPromptIndex(
                            (i) => (i + 1) % WEEKEND_REFLECTIONS.length
                          )
                        }
                        className="text-xs text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
                      >
                        Đổi câu hỏi khác
                      </button>
                      <button
                        type="button"
                        onClick={handleUsePrompt}
                        className="px-3.5 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                      >
                        Viết theo gợi ý này
                      </button>
                    </div>
                  </div>
                </div>

                {bellHistory.sessions.length > 0 && (
                  <div className="p-5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f7f5]/80 dark:bg-[#1a221e] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                        <Bell className="w-3.5 h-3.5" />
                        <span>Lịch sử ngồi yên cùng chuông</span>
                      </p>
                      <span className="text-xs font-mono tabular-nums text-[#5c5952] dark:text-[#a8a49c]">
                        {bellHistory.sessions.length} phiên ·{" "}
                        {bellHistory.totalMinutes} phút tổng cộng
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {bellHistory.sessions.slice(0, 8).map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1b1f1c] border border-[#dce6df] dark:border-[#2c3a32] text-xs text-[#1e1d1a] dark:text-[#ece8e1]"
                        >
                          <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                            {s.title.match(/(\d+\s*phút)/)?.[1] || "Ngồi yên"}
                          </span>
                          <span aria-hidden="true" className="text-[#868178]">
                            ·
                          </span>
                          <span className="text-[#5c5952] dark:text-[#a8a49c] tabular-nums">
                            {formatViTime(s.date)}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h2 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                    Hệ thống hóa kiến thức đã học ({completedLessons.length}/
                    {SUTTA_LESSONS.length} bài)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {SUTTA_THEMES.map((theme) => {
                      const themeLessons = SUTTA_LESSONS.filter(
                        (s) => s.themeId === theme.id
                      );
                      const doneCount = themeLessons.filter((s) =>
                        progress.completedSuttaIds.includes(s.id)
                      ).length;
                      return (
                        <div
                          key={theme.id}
                          className="p-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
                            <span>{theme.name}</span>
                            <span className="font-mono tabular-nums text-[#1f4a3c] dark:text-[#89bda8]">
                              {doneCount}/{themeLessons.length}
                            </span>
                          </div>
                          <div className="h-1 rounded-full bg-[#e4dfd6] dark:bg-[#2a2f2b] overflow-hidden">
                            <div
                              className="h-full bg-[#1f4a3c] dark:bg-[#78ad98]"
                              style={{
                                width: `${
                                  themeLessons.length > 0
                                    ? (doneCount / themeLessons.length) * 100
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : archiveTab === "margins" ? (
              <MarginNotesSection
                lessonNotes={progress.lessonNotes}
                searchQuery={searchQuery}
                onOpenLesson={onOpenLesson}
                onSaveLessonNote={onSaveLessonNote}
                onSaveAsQuote={(lesson, quote) =>
                  onAddEntry(
                    `Trích dẫn: ${lesson.title}`,
                    quote,
                    "",
                    lesson.themeName,
                    {
                      type: "quote",
                      refCode: lesson.refCode,
                      suttaId: lesson.id,
                    }
                  )
                }
                onPinLessonToNotebook={(lessonId) =>
                  handlePinToNotebook(`lesson:${lessonId}`)
                }
              />
            ) : (
              <div className="space-y-4">
                {/* Mobile smart single-row filter bar */}
                <div className="flex sm:hidden items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileEntryFilterOpen(true)}
                      className="text-xs text-[#5c5952] dark:text-[#a8a49c] tabular-nums truncate cursor-pointer text-left"
                    >
                      <span className="font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
                        {entryFilterLabels[filterType] || "Tất cả"}
                      </span>
                      <span>
                        {tagFilter !== "all" ? ` · ${tagFilter}` : ""} ({filteredEntries.length})
                      </span>
                    </button>
                    {(filterType !== "all" ||
                      tagFilter !== "all" ||
                      searchQuery.trim() !== "") && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType("all");
                          setTagFilter("all");
                          setLocalQuery("");
                          onClearExternalQuery?.();
                        }}
                        className="text-[11px] font-medium text-[#8a6a33] dark:text-[#c9a96e] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Xóa lọc
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-expanded={mobileEntryFilterOpen}
                    onClick={() => setMobileEntryFilterOpen(true)}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mobileEntryFilterCount > 0
                        ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                        : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
                    }`}
                  >
                    <ListFilter className="w-3.5 h-3.5 shrink-0" />
                    <span>Lọc</span>
                    {mobileEntryFilterCount > 0 && (
                      <span className="font-mono text-[11px] tabular-nums opacity-90">
                        ({mobileEntryFilterCount})
                      </span>
                    )}
                  </button>
                </div>

                {/* Desktop / tablet filter strip */}
                <div className="hidden sm:flex flex-row items-center justify-between gap-2.5">
                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] max-w-full overflow-x-auto no-scrollbar self-start">
                    {(
                      [
                        ["all", "Tất cả"],
                        ["quote", "Trích dẫn"],
                        ["reflection", "Tự ghi"],
                        ["lesson", "Bài kinh"],
                        ["quick", "5 phút"],
                        ["guide", "Học 1:1"],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setFilterType(val);
                          setTagFilter("all");
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          filterType === val
                            ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                            : "text-[#5c5952] dark:text-[#a8a49c]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-start gap-2.5 w-auto shrink-0">
                    {availableTags.length > 0 && (
                      <SearchableSelect
                        ariaLabel={
                          filterType === "quote"
                            ? "Lọc theo bộ sưu tập"
                            : "Lọc theo chủ đề"
                        }
                        value={tagFilter}
                        onChange={setTagFilter}
                        clearValue="all"
                        align="right"
                        placeholder={
                          filterType === "quote"
                            ? "Tất cả bộ sưu tập"
                            : "Tất cả chủ đề"
                        }
                        activeTone={tagFilter !== "all" ? "forest" : "neutral"}
                        className="w-52 max-w-[240px]"
                        options={[
                          {
                            value: "all",
                            label:
                              filterType === "quote"
                                ? "Tất cả bộ sưu tập"
                                : "Tất cả chủ đề",
                          },
                          ...availableTags.map(([t, count]) => ({
                            value: t,
                            label: t,
                            badge: `(${count})`,
                          })),
                        ]}
                      />
                    )}

                    {(filterType !== "all" ||
                      tagFilter !== "all" ||
                      searchQuery.trim() !== "") && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType("all");
                          setTagFilter("all");
                          setLocalQuery("");
                          onClearExternalQuery?.();
                        }}
                        className="text-xs text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                      >
                        Xóa lọc
                      </button>
                    )}
                  </div>
                </div>

                {mobileEntryFilterOpen &&
                  typeof document !== "undefined" &&
                  createPortal(
                    <div
                      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px] sm:hidden"
                      onClick={() => setMobileEntryFilterOpen(false)}
                    >
                      <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Lọc ghi chép Sổ tay"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-h-[82vh] flex flex-col rounded-t-2xl border-t border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#191c1a] shadow-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]"
                      >
                        <div
                          aria-hidden="true"
                          className="mx-auto mt-2.5 mb-1 w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] shrink-0"
                        />
                        <div className="px-4 py-2.5 border-b border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-2 shrink-0">
                          <div className="min-w-0">
                            <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                              Lọc ghi chép
                            </p>
                            <p className="text-[11px] text-[#6a665f] dark:text-[#9c9890] tabular-nums">
                              Đang khớp {filteredEntries.length} / {progress.journalEntries.length} mục
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMobileEntryFilterOpen(false)}
                            aria-label="Đóng bộ lọc"
                            className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-4 space-y-4 overflow-y-auto overscroll-contain">
                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                              Loại ghi chép
                            </p>
                            <div className="grid grid-cols-2 gap-1.5">
                              {(
                                [
                                  ["all", "Tất cả"],
                                  ["quote", "Trích dẫn"],
                                  ["reflection", "Tự ghi"],
                                  ["lesson", "Bài kinh"],
                                  ["quick", "5 phút"],
                                  ["guide", "Học 1:1"],
                                ] as const
                              ).map(([val, label]) => {
                                const active = filterType === val;
                                const count = entryTypeCounts[val] ?? 0;
                                return (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => {
                                      setFilterType(val);
                                      setTagFilter("all");
                                    }}
                                    className={`h-10 px-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                      active
                                        ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                                        : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
                                    }`}
                                  >
                                    <span className="truncate">{label}</span>
                                    <span
                                      className={`font-mono text-[11px] tabular-nums ${
                                        active
                                          ? "opacity-90"
                                          : "text-[#868178]"
                                      }`}
                                    >
                                      {count}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {availableTags.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                                {filterType === "quote"
                                  ? "Bộ sưu tập"
                                  : "Chủ đề"}
                              </p>
                              <SearchableSelect
                                ariaLabel={
                                  filterType === "quote"
                                    ? "Lọc theo bộ sưu tập"
                                    : "Lọc theo chủ đề"
                                }
                                value={tagFilter}
                                onChange={setTagFilter}
                                clearValue="all"
                                placeholder={
                                  filterType === "quote"
                                    ? "Tất cả bộ sưu tập"
                                    : "Tất cả chủ đề"
                                }
                                activeTone={
                                  tagFilter !== "all" ? "forest" : "neutral"
                                }
                                options={[
                                  {
                                    value: "all",
                                    label:
                                      filterType === "quote"
                                        ? "Tất cả bộ sưu tập"
                                        : "Tất cả chủ đề",
                                  },
                                  ...availableTags.map(([t, count]) => ({
                                    value: t,
                                    label: t,
                                    badge: `(${count})`,
                                  })),
                                ]}
                              />
                            </div>
                          )}
                        </div>

                        <div className="px-4 pt-3 border-t border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-3 shrink-0">
                          <button
                            type="button"
                            disabled={filterType === "all" && tagFilter === "all"}
                            onClick={() => {
                              setFilterType("all");
                              setTagFilter("all");
                            }}
                            className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                          >
                            Xóa bộ lọc
                          </button>
                          <button
                            type="button"
                            onClick={() => setMobileEntryFilterOpen(false)}
                            className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                          >
                            Xem {filteredEntries.length} ghi chép
                          </button>
                        </div>
                      </div>
                    </div>,
                    document.body
                  )}

                {filteredEntries.length === 0 ? (
                  <div className="py-12 px-4 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c]">
                    {searchQuery.trim()
                      ? "Không tìm thấy trang sổ nào khớp từ khóa này."
                      : "Chưa có dòng ghi chép nào ở mục này. Viết vài dòng ở trên hoặc lưu trích dẫn khi đọc bài kinh để bắt đầu."}
                  </div>
                ) : (
                  <div
                    className={`space-y-4 ${
                      filteredEntries.length > 6
                        ? "max-h-[780px] overflow-y-auto overscroll-contain scroll-thin pr-1"
                        : ""
                    }`}
                  >
                {filteredEntries.map((entry) => {
                  const typeLabel =
                    entry.type === "lesson"
                      ? "Bài kinh"
                      : entry.type === "quote"
                      ? "Trích dẫn"
                      : entry.type === "guide"
                      ? "Học 1:1"
                      : entry.type === "quick"
                      ? "Thực tập 5 phút"
                      : "Tự ghi";
                  const linkedLesson = entry.suttaId
                    ? SUTTA_LESSONS.find((s) => s.id === entry.suttaId)
                    : undefined;
                  const entryFullText = `${entry.title} ${entry.content} ${
                    entry.application || ""
                  } ${entry.refCode || ""}`;
                  const autoSuttas = detectRelatedSuttas(
                    entryFullText,
                    entry.suttaId,
                    3
                  );
                  const isRichNote =
                    entry.type === "guide" ||
                    entry.tag === "Sổ tay" ||
                    entry.tag === "Sổ tay AI";
                  const autoTerms = isRichNote
                    ? detectRelatedGlossaryTerms(
                        `${entry.content} ${entry.application || ""}`,
                        5
                      )
                    : [];
                  const isEditing = editingId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      className="p-4 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-3"
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              maxLength={200}
                              aria-label="Sửa tiêu đề"
                              className="sm:col-span-2 w-full min-h-[40px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                            />
                            <input
                              type="text"
                              value={editTag}
                              onChange={(e) => setEditTag(e.target.value)}
                              maxLength={60}
                              placeholder="Chủ đề"
                              aria-label="Sửa chủ đề"
                              className="w-full min-h-[40px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                            />
                          </div>
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            maxLength={8000}
                            rows={4}
                            aria-label="Sửa nội dung"
                            className="w-full p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                          />
                          <input
                            type="text"
                            value={editApplication}
                            onChange={(e) => setEditApplication(e.target.value)}
                            maxLength={600}
                            placeholder={entry.type === "quote" ? "Ghi chú cá nhân..." : "Thực hành hôm nay..."}
                            aria-label={entry.type === "quote" ? "Sửa ghi chú cá nhân" : "Sửa phần thực hành"}
                            className="w-full min-h-[40px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Hủy</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEdit(entry.id)}
                              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Lưu thay đổi</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
                                <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                                  {typeLabel}
                                </span>
                                {entry.tag && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#1f4a3c] dark:text-[#89bda8]">
                                      {entry.tag}
                                    </span>
                                  </>
                                )}
                                {entry.refCode && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono">{entry.refCode}</span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatViTime(entry.date)}
                                </span>
                              </div>
                              <h3 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                                {entry.title}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handlePinToNotebook(`journal:${entry.id}`)
                                }
                                title="Đưa vào Tra cứu nội bộ"
                                aria-label="Đưa ghi chép vào Tra cứu nội bộ"
                                className="p-2 rounded-lg text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                              >
                                <NotebookPen className="w-3.5 h-3.5" />
                              </button>
                              {onCreateCustomCard && (() => {
                                const cardId = `card-from-${entry.id}`;
                                const alreadyCarded = progress.customCards.some(
                                  (c) => c.id === cardId
                                );
                                const justAdded = recentlyCardedId === entry.id;
                                return (
                                  <button
                                    type="button"
                                    disabled={alreadyCarded}
                                    onClick={() => {
                                      const front = entry.title.slice(0, 200);
                                      const back =
                                        entry.type === "quote" && entry.application
                                          ? `${entry.content}\n\nGhi chú: ${entry.application}`
                                          : entry.content;
                                      onCreateCustomCard({
                                        id: cardId,
                                        front,
                                        back: back.slice(0, 1200),
                                        hint: entry.refCode || entry.tag,
                                        date: new Date().toISOString(),
                                      });
                                      setRecentlyCardedId(entry.id);
                                      window.setTimeout(() => {
                                        setRecentlyCardedId((cur) =>
                                          cur === entry.id ? null : cur
                                        );
                                      }, 2000);
                                    }}
                                    title={
                                      alreadyCarded
                                        ? "Đã có trong Flashcards"
                                        : "Chuyển thành thẻ Flashcard"
                                    }
                                    aria-label={
                                      alreadyCarded
                                        ? "Đã chuyển thành thẻ Flashcard"
                                        : "Chuyển ghi chép thành thẻ Flashcard"
                                    }
                                    className={`p-2 rounded-lg transition-colors ${
                                      alreadyCarded || justAdded
                                        ? "text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                                        : "text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                                    }`}
                                  >
                                    {alreadyCarded || justAdded ? (
                                      <Check className="w-3.5 h-3.5" />
                                    ) : (
                                      <Layers className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                );
                              })()}
                              {entry.type === "quote" && (
                                <button
                                  type="button"
                                  onClick={() => setActiveQuoteCard(entry)}
                                  aria-label="Tạo thẻ ảnh câu kinh"
                                  title="Tạo thẻ ảnh câu kinh"
                                  className="p-2 rounded-lg text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => startEdit(entry)}
                                aria-label="Sửa ghi chép"
                                className="p-2 rounded-lg text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteEntry(entry.id)}
                                aria-label="Xóa ghi chép"
                                className="p-2 rounded-lg text-[#868178] hover:text-[#8b4531] dark:hover:text-[#d88f7a] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {isRichNote ? (
                            <RichText
                              content={entry.content}
                              className="text-sm text-[#2b2926] dark:text-[#d6d1c9] font-serif"
                            />
                          ) : (
                            <p
                              className={`text-sm leading-relaxed whitespace-pre-wrap ${
                                entry.type === "quote"
                                  ? "font-serif italic text-[#1e1d1a] dark:text-[#f0ece4]"
                                  : "text-[#2b2926] dark:text-[#d6d1c9]"
                              }`}
                            >
                              <InteractiveGlossaryText
                                text={
                                  entry.type === "quote"
                                    ? `“${entry.content}”`
                                    : entry.content
                                }
                              />
                            </p>
                          )}

                          {entry.application && (
                            <p className="text-sm text-[#1f4a3c] dark:text-[#89bda8] pt-2 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b]">
                              <strong className="font-medium">
                                {entry.type === "quote"
                                  ? "Ghi chú cá nhân: "
                                  : "Thực hành hôm nay: "}
                              </strong>
                              <InteractiveGlossaryText text={entry.application} />
                            </p>
                          )}

                          {autoTerms.length > 0 && (
                            <div className="space-y-2 pt-1.5">
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                                <span className="text-[#868178]">Thuật ngữ:</span>
                                {autoTerms.map((term) => {
                                  const isOpen =
                                    previewTermEntry?.entryId === entry.id &&
                                    previewTermEntry.term.id === term.id;
                                  return (
                                    <button
                                      key={term.id}
                                      type="button"
                                      onClick={() =>
                                        setPreviewTermEntry(
                                          isOpen ? null : { entryId: entry.id, term }
                                        )
                                      }
                                      className={`underline decoration-dotted underline-offset-4 cursor-pointer transition-colors ${
                                        isOpen
                                          ? "font-medium text-[#1f4a3c] dark:text-[#89bda8]"
                                          : "text-[#8a6a33] dark:text-[#c9a96e] hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                                      }`}
                                    >
                                      {term.termVi.replace(/\s*\(.*?\)\s*/g, "").trim()}
                                    </button>
                                  );
                                })}
                              </div>
                              {previewTermEntry?.entryId === entry.id && (
                                <div className="p-3 rounded-xl bg-[#f8f3e3] dark:bg-[#242018] border border-[#e4dfd6] dark:border-[#3c3424] text-xs space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="font-serif font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                                      {previewTermEntry.term.termVi}
                                      {previewTermEntry.term.pali && (
                                        <span className="ml-1.5 font-sans italic font-normal text-[#8a6a33] dark:text-[#c9a96e]">
                                          P: {previewTermEntry.term.pali}
                                        </span>
                                      )}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewTermEntry(null)}
                                      aria-label="Đóng giải nghĩa"
                                      className="p-0.5 text-[#5c5952] cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <p className="text-[#2b2926] dark:text-[#d6d1c9] leading-relaxed">
                                    {previewTermEntry.term.shortDef}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {(linkedLesson || autoSuttas.length > 0) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs">
                              {linkedLesson && (
                                <button
                                  type="button"
                                  onClick={() => onOpenLesson(linkedLesson)}
                                  className="font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  Mở lại bài kinh {linkedLesson.refCode} →
                                </button>
                              )}
                              {autoSuttas.map((s) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => onOpenLesson(s)}
                                  className="inline-flex items-center gap-1 text-[#8a6a33] dark:text-[#c9a96e] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  <span className="font-mono text-[11px]">{s.refCode}</span>
                                  <span>·</span>
                                  <span className="truncate max-w-[180px]">{s.title}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </article>
                  );
                })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {showWeeklyCard && (
        <WeeklySummaryCardModal
          progress={progress}
          onClose={() => setShowWeeklyCard(false)}
        />
      )}

      {showLetter && (
        <MonthlyLetterModal
          progress={progress}
          onClose={() => setShowLetter(false)}
          onSaveLetterToJournal={(t, c) => onAddEntry(t, c, "", "Tổng kết tháng")}
        />
      )}

      {showPrint && (
        <PrintableBookletModal
          progress={progress}
          onClose={() => setShowPrint(false)}
        />
      )}

      {showFreeWrite && (
        <FreeWriteModal
          onClose={() => setShowFreeWrite(false)}
          onSave={(t, c, p) => onAddEntry(t, c, p, "Lắng nghe sâu")}
        />
      )}

      {activeQuoteCard && (
        <QuoteCardModal
          quote={activeQuoteCard.content}
          sourceTitle={activeQuoteCard.title}
          refCode={activeQuoteCard.refCode}
          onClose={() => setActiveQuoteCard(null)}
        />
      )}
    </div>
  );
}
