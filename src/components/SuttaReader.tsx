import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlignCenter,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Columns2,
  Copy,
  ExternalLink,
  Highlighter,
  Image as ImageIcon,
  List,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  PenLine,
  X,
} from "lucide-react";
import { getConfidenceTone, getLessonAcademicMeta } from "../data/academicSources";
import { GLOSSARY_TERMS } from "../data/glossary";
import { HAN_PALI_COMPARISONS } from "../data/hanPaliComparisons";
import { PALI_COMPARISON_NOTES } from "../data/paliNotes";
import { SUTTA_LESSONS } from "../data/suttas";
import { TRANSLATION_COMPARISONS } from "../data/translationComparisons";
import {
  GlossaryTerm,
  LessonMarginNote,
  ReadingPreferences,
  SuttaLesson,
} from "../types/dharma";
import {
  InteractiveGlossaryText,
  SavedPassageNote,
} from "./InteractiveGlossaryText";
import { QuoteCardModal } from "./QuoteCardModal";

interface SuttaReaderProps {
  lesson: SuttaLesson;
  isCompleted: boolean;
  fontSize: "normal" | "large";
  readingPrefs?: ReadingPreferences;
  initialResumePct?: number;
  focusMode: boolean;
  savedTermIds: string[];
  lessonNote: LessonMarginNote;
  savedPassageNotes?: SavedPassageNote[];
  onOpenJournal?: () => void;
  onToggleFontSize: () => void;
  onToggleFocusMode: () => void;
  onToggleSaveTerm: (termId: string) => void;
  onSaveLessonNote: (lessonId: string, next: LessonMarginNote) => void;
  onSaveQuote: (lesson: SuttaLesson, quoteText: string) => void;
  onCompleteLesson: (lesson: SuttaLesson, note: string, application: string) => void;
  onUpdateResume?: (lessonId: string, scrollPct: number) => void;
  onBack: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onAskTeacher: (prompt: string) => void;
}

export function SuttaReader({
  lesson,
  isCompleted,
  fontSize,
  readingPrefs,
  initialResumePct,
  focusMode,
  savedTermIds,
  lessonNote,
  savedPassageNotes = [],
  onOpenJournal,
  onToggleFocusMode,
  onToggleSaveTerm,
  onSaveLessonNote,
  onSaveQuote,
  onCompleteLesson,
  onUpdateResume,
  onBack,
  onOpenLesson,
  onAskTeacher,
}: SuttaReaderProps) {
  const [note, setNote] = useState("");
  const [application, setApplication] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [quoteSavedKey, setQuoteSavedKey] = useState<string | null>(null);
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const [showResumeBanner, setShowResumeBanner] = useState(
    Boolean(initialResumePct && initialResumePct >= 10 && initialResumePct < 96)
  );
  const [readPct, setReadPct] = useState(0);
  const [citationCopied, setCitationCopied] = useState(false);
  const lastSavedPctRef = useRef(0);

  useEffect(() => {
    setShowResumeBanner(
      Boolean(initialResumePct && initialResumePct >= 10 && initialResumePct < 96)
    );
    setReadPct(0);
    setCitationCopied(false);
    lastSavedPctRef.current = 0;
  }, [lesson.id, initialResumePct]);

  // Smooth ultra-thin reading progress bar at top edge + throttled resume sync
  useEffect(() => {
    let timer: number | undefined;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const docEl = document.documentElement;
        const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
        const pct = Math.max(
          0,
          Math.min(100, (window.scrollY / maxScroll) * 100)
        );
        setReadPct(pct);
      });
      if (!onUpdateResume) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const docEl = document.documentElement;
        const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
        const pct = Math.max(
          0,
          Math.min(100, Math.round((window.scrollY / maxScroll) * 100))
        );
        if (Math.abs(pct - lastSavedPctRef.current) >= 8 && pct >= 8) {
          lastSavedPctRef.current = pct;
          onUpdateResume(lesson.id, pct);
        }
      }, 900);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [lesson.id, onUpdateResume]);

  // Inline paragraph margin note editing
  const [editingParaKey, setEditingParaKey] = useState<string | null>(null);
  const [paraDraft, setParaDraft] = useState("");
  const [quickSummaryOpen, setQuickSummaryOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [parallelView, setParallelView] = useState(false);
  const [hanPaliMode, setHanPaliMode] = useState(false);
  const [hanPaliCopied, setHanPaliCopied] = useState(false);
  const [verseMode, setVerseMode] = useState(false);
  const [vnCompareMode, setVnCompareMode] = useState<
    "off" | "traditional" | "compare"
  >("off");
  const [compareMenuOpen, setCompareMenuOpen] = useState(false);
  const compareMenuRef = useRef<HTMLDivElement | null>(null);
  const [showQuoteCard, setShowQuoteCard] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [practiceNoteOpen, setPracticeNoteOpen] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  const getTodayKey = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  useEffect(() => {
    setNote("");
    setApplication("");
    setSavedNotice(false);
    setActiveTerm(null);
    setEditingParaKey(null);
    setParaDraft("");
    setQuickSummaryOpen(false);
    setTocOpen(false);
    setVerseMode(false);
    setVnCompareMode("off");
    setHanPaliMode(false);
    setHanPaliCopied(false);
    setCompareMenuOpen(false);
    setParallelView(
      Boolean(
        lesson.excerptPali &&
          typeof window !== "undefined" &&
          window.innerWidth >= 768
      )
    );
    setShowQuoteCard(false);
    setSourcesOpen(false);
    setPracticeNoteOpen(false);
    try {
      const raw = window.localStorage.getItem(
        `dhamma_practice_steps_${lesson.id}`
      );
      if (raw) {
        const parsed = JSON.parse(raw) as { date?: string; steps?: number[] };
        if (parsed.date === getTodayKey() && Array.isArray(parsed.steps)) {
          setCheckedSteps(
            parsed.steps.filter((i) => typeof i === "number" && i >= 0)
          );
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    setCheckedSteps([]);
  }, [lesson.id, lesson.excerptPali]);

  const togglePracticeStep = (stepIndex: number) => {
    setCheckedSteps((prev) => {
      const next = prev.includes(stepIndex)
        ? prev.filter((i) => i !== stepIndex)
        : [...prev, stepIndex].sort((a, b) => a - b);
      try {
        window.localStorage.setItem(
          `dhamma_practice_steps_${lesson.id}`,
          JSON.stringify({ date: getTodayKey(), steps: next })
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Laptop reading keyboard shortcuts: F toggles focus mode, Esc exits modal/focus mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isTyping) return;
      if (e.key === "Escape") {
        if (activeTerm) {
          setActiveTerm(null);
        } else if (focusMode) {
          onToggleFocusMode();
        }
      } else if (
        (e.key === "f" || e.key === "F") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        onToggleFocusMode();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTerm, focusMode, onToggleFocusMode]);

  const handleToggleHighlight = (key: string, text: string) => {
    const exists = lessonNote.highlights.includes(key);
    const nextHighlights = exists
      ? lessonNote.highlights.filter((k) => k !== key)
      : [...lessonNote.highlights, key].slice(0, 30);

    onSaveLessonNote(lesson.id, {
      highlights: nextHighlights,
      notes: lessonNote.notes,
    });

    if (!exists) {
      onSaveQuote(lesson, text);
      setQuoteSavedKey(key);
      window.setTimeout(() => {
        setQuoteSavedKey((cur) => (cur === key ? null : cur));
      }, 2800);
    }
  };

  const openParaNote = (key: string) => {
    setEditingParaKey(key);
    setParaDraft(lessonNote.notes[key] || "");
  };

  const saveParaNote = (key: string) => {
    const trimmed = paraDraft.trim().slice(0, 500);
    const nextNotes = { ...lessonNote.notes };
    if (trimmed) {
      nextNotes[key] = trimmed;
    } else {
      delete nextNotes[key];
    }
    onSaveLessonNote(lesson.id, {
      highlights: lessonNote.highlights,
      notes: nextNotes,
    });
    setEditingParaKey(null);
    setParaDraft("");
  };

  const relatedTerms = lesson.termIds
    .map((id) => GLOSSARY_TERMS.find((t) => t.id === id))
    .filter((t): t is GlossaryTerm => Boolean(t));

  const currentIndex = SUTTA_LESSONS.findIndex((s) => s.id === lesson.id);
  const nextLesson =
    currentIndex >= 0 && currentIndex < SUTTA_LESSONS.length - 1
      ? SUTTA_LESSONS[currentIndex + 1]
      : null;

  const fontFamClass =
    readingPrefs?.fontFamily === "sans" ? "font-sans" : "font-serif";
  const leadingClass =
    readingPrefs?.lineHeight === "snug"
      ? "leading-[1.68]"
      : readingPrefs?.lineHeight === "spacious"
      ? "leading-[2.12]"
      : "leading-[1.86]";
  const maxWidthClass =
    readingPrefs?.maxWidth === "narrow"
      ? "max-w-[60ch]"
      : readingPrefs?.maxWidth === "wide"
      ? "max-w-[88ch]"
      : "max-w-[70ch]";

  const bodySizeClass = `${fontFamClass} ${
    fontSize === "large" ? "text-[18px]" : "text-[16px]"
  } ${leadingClass} ${maxWidthClass}`;

  const handleSave = () => {
    onCompleteLesson(lesson, note.trim(), application.trim());
    setSavedNotice(true);
    setNote("");
    setApplication("");
    setPracticeNoteOpen(false);
    window.setTimeout(() => setSavedNotice(false), 4500);
  };

  const academicMeta = getLessonAcademicMeta(lesson);
  const vnComparison = TRANSLATION_COMPARISONS[lesson.id];
  const hanPali = HAN_PALI_COMPARISONS[lesson.id];

  const hasPaliParallel = Boolean(
    lesson.excerptPali || PALI_COMPARISON_NOTES[lesson.id]?.length
  );
  const hasCompareOptions = hasPaliParallel || Boolean(hanPali) || Boolean(vnComparison);
  const activeCompareLabel = parallelView
    ? "Song song Pāli"
    : hanPaliMode
    ? "Hán ↔ Pāli"
    : vnCompareMode === "traditional"
    ? "Truyền thống"
    : vnCompareMode === "compare"
    ? "Đối chiếu 2 bản"
    : null;

  useEffect(() => {
    if (!compareMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        compareMenuRef.current &&
        !compareMenuRef.current.contains(e.target as Node)
      ) {
        setCompareMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCompareMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [compareMenuOpen]);

  const handleCopyHanPali = async () => {
    if (!hanPali) return;
    const text = [
      `ĐỐI CHIẾU SONG SONG — ${lesson.title}`,
      `[Pāli–Việt | ${hanPali.paliRef}]`,
      `“${hanPali.paliViText}”`,
      hanPali.paliOriginalHint ? `(${hanPali.paliOriginalHint})` : "",
      "",
      `[Hán–Việt | ${hanPali.hanRef}]`,
      `“${hanPali.hanViText}”`,
      hanPali.hanOriginalHint ? `(${hanPali.hanOriginalHint})` : "",
      "",
      `Ghi chú: ${hanPali.comparisonNote}`,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setHanPaliCopied(true);
      window.setTimeout(() => setHanPaliCopied(false), 2600);
    } catch {
      setHanPaliCopied(false);
    }
  };

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setTocOpen(false);
    }
  };

  const tocItems = [
    { id: "sec-summary", label: "Tóm tắt cốt lõi" },
    { id: "sec-excerpt", label: "Trích yếu & đối chiếu" },
    { id: "sec-lecture", label: "Bài giảng dễ hiểu" },
    { id: "sec-misconceptions", label: "Hiểu sai thường gặp" },
    { id: "sec-practice", label: "Thực tập hôm nay" },
    { id: "sec-sources", label: "Nguồn dẫn học thuật" },
  ];

  const [isMobileReader, setIsMobileReader] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 639px)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobileReader(e.matches);
    setIsMobileReader(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!tocOpen || !isMobileReader) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [tocOpen, isMobileReader]);

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(academicMeta.citation);
      setCitationCopied(true);
      window.setTimeout(() => setCitationCopied(false), 2600);
    } catch {
      setCitationCopied(false);
    }
  };

  return (
    <div
      className={`${
        focusMode
          ? `pt-8 pb-24 mx-auto ${
              readingPrefs?.maxWidth === "wide"
                ? "max-w-[960px]"
                : readingPrefs?.maxWidth === "narrow"
                ? "max-w-[680px]"
                : "max-w-[800px]"
            }`
          : "pt-5 sm:pt-6 pb-24 sm:pb-20"
      } space-y-6 sm:space-y-8`}
    >
      {/* Ultra-thin reading progress indicator at viewport top */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-[#1f4a3c] dark:bg-[#89bda8] transition-[width] duration-150"
          style={{ width: `${readPct}%` }}
        />
      </div>
      {showResumeBanner && initialResumePct !== undefined && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#f8f3e3] dark:bg-[#272318] border border-[#e4dfd6] dark:border-[#3c3424] text-xs text-[#1e1d1a] dark:text-[#ece8e1]">
          <p className="no-justify">
            Bạn đang đọc dở bài này ở khoảng{" "}
            <strong className="font-mono tabular-nums">{initialResumePct}%</strong> trang.
          </p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                const docEl = document.documentElement;
                const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
                window.scrollTo({
                  top: Math.round((maxScroll * initialResumePct) / 100),
                  behavior: "smooth",
                });
                setShowResumeBanner(false);
              }}
              className="font-semibold text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
            >
              Cuộn tới chỗ cũ
            </button>
            <button
              type="button"
              onClick={() => setShowResumeBanner(false)}
              className="text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
            >
              Ẩn
            </button>
          </div>
        </div>
      )}

      {/* Top reader utility bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <button
          type="button"
          onClick={() => {
            if (focusMode) onToggleFocusMode();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5c5952] dark:text-[#b4b0a8] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Quay lại</span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              focusMode
                ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Thoát</span>
                <span className="hidden sm:inline">Thoát đọc tập trung</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Tập trung</span>
                <span className="hidden sm:inline">Đọc tập trung</span>
              </>
            )}
          </button>

          {!focusMode && (
            <button
              type="button"
              onClick={() =>
                onAskTeacher(
                  `Thầy ơi, con đang học bài "${lesson.title}" (${lesson.refCode}). Thầy có thể giảng sâu hơn hoặc lấy thêm ví dụ đời sống giúp con dễ nhớ không ạ?`
                )
              }
              className="inline-flex items-center px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] hover:bg-[#183a2f] dark:hover:bg-[#3a7f68] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Hỏi Thầy
            </button>
          )}
        </div>
      </div>

      {/* Main Layout (single balanced reading column) */}
      <div className="space-y-10">
        <article
          className={`space-y-10 mx-auto ${
            focusMode
              ? "w-full"
              : readingPrefs?.maxWidth === "wide"
              ? "max-w-[960px]"
              : readingPrefs?.maxWidth === "narrow"
              ? "max-w-[700px]"
              : "max-w-[820px]"
          }`}
        >
          {/* Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
              <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
                {lesson.refCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lesson.levelLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.themeName}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {lesson.durationMinutes} phút
              </span>
              {academicMeta.isAdvancedDetailed && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => jumpToSection("sec-sources")}
                    title={`Xem phân tích nguồn gốc & độ tin cậy học thuật: ${academicMeta.confidenceLabel}`}
                    className={`font-mono tabular-nums hover:underline underline-offset-4 cursor-pointer ${
                      getConfidenceTone(academicMeta.confidencePct).text
                    }`}
                  >
                    ~{academicMeta.confidencePct}% học thuật
                  </button>
                </>
              )}
            </div>

            <h1 className="font-serif text-[26px] sm:text-[40px] leading-[1.2] sm:leading-[1.18] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {lesson.title}
            </h1>
            <p className="text-sm text-[#5c5952] dark:text-[#9c9890] italic">
              {lesson.paliTitle} — {lesson.collection}
            </p>
          </header>

          {/* 0. Optional 1-minute quick card + collapsible mini Table of Contents */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] pb-3 text-xs">
              <button
                type="button"
                onClick={() => setQuickSummaryOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                  quickSummaryOpen
                    ? "text-[#8a6a33] dark:text-[#c9a96e]"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span>
                  {quickSummaryOpen ? "Ẩn tóm tắt 1 phút" : "Tóm tắt 1 phút"}
                </span>
              </button>

              <span className="text-[#d8d1c5] dark:text-[#343934]" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                aria-expanded={tocOpen}
                onClick={() => setTocOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer ${
                  tocOpen
                    ? "text-[#1f4a3c] dark:text-[#89bda8]"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Mục lục bài</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    tocOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {tocOpen && !isMobileReader && (
              <nav
                aria-label="Mục lục bài học"
                className="p-3.5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white/80 dark:bg-[#1b1f1c] grid grid-cols-2 sm:grid-cols-3 gap-1.5"
              >
                {tocItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToSection(item.id)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left text-xs text-[#2b2926] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] cursor-pointer"
                  >
                    <span className="font-mono text-[11px] text-[#8a6a33] dark:text-[#c9a96e] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </nav>
            )}

            {tocOpen &&
              isMobileReader &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px]"
                  onClick={() => setTocOpen(false)}
                >
                  <nav
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mục lục nhanh bài học"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-h-[78vh] flex flex-col rounded-t-2xl border-t border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#191c1a] shadow-2xl pb-[calc(1rem+env(safe-area-inset-bottom))]"
                  >
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-2.5 mb-1 w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] shrink-0"
                    />
                    <div className="px-4 py-2.5 border-b border-[#e4dfd6]/80 dark:border-[#262c27] flex items-start justify-between gap-3 shrink-0">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-mono text-[11px] text-[#8a6a33] dark:text-[#c9a96e] tabular-nums">
                          {lesson.refCode} · Đã đọc {readPct}%
                        </p>
                        <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {lesson.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTocOpen(false)}
                        aria-label="Đóng mục lục"
                        className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-3 space-y-1 overflow-y-auto overscroll-contain">
                      {tocItems.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => jumpToSection(item.id)}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-left text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] active:bg-[#f2efe9] dark:active:bg-[#232724] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] tabular-nums shrink-0">
                              0{idx + 1}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#868178] shrink-0" />
                        </button>
                      ))}
                    </div>
                    {focusMode && (
                      <div className="px-4 pt-2 border-t border-[#e4dfd6]/80 dark:border-[#262c27] shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setTocOpen(false);
                            onToggleFocusMode();
                          }}
                          className="w-full py-2.5 rounded-xl border border-[#1f4a3c]/40 dark:border-[#89bda8]/40 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] cursor-pointer"
                        >
                          Thoát chế độ đọc tập trung
                        </button>
                      </div>
                    )}
                  </nav>
                </div>,
                document.body
              )}

            {isMobileReader &&
              readPct >= 6 &&
              typeof document !== "undefined" &&
              createPortal(
                <button
                  type="button"
                  onClick={() => setTocOpen(true)}
                  aria-label="Mở mục lục nhanh"
                  className={`fixed right-4 z-30 inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#d8d1c5] dark:border-[#343934] bg-[#faf8f4]/95 dark:bg-[#1b1f1c]/95 backdrop-blur-md shadow-lg text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] active:scale-[0.97] transition-transform cursor-pointer ${
                    focusMode
                      ? "bottom-[calc(1rem+env(safe-area-inset-bottom))]"
                      : "bottom-[calc(5rem+env(safe-area-inset-bottom))]"
                  }`}
                >
                  <List className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                  <span>Mục lục</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#8a6a33] dark:text-[#c9a96e]">
                    {readPct}%
                  </span>
                </button>,
                document.body
              )}

            {quickSummaryOpen && (
              <div className="p-5 rounded-xl bg-[#f8f3e3] dark:bg-[#272318] border border-[#e0d3b2] dark:border-[#493f2a] space-y-2.5 text-sm">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
                  Bản tóm tắt 1 phút · {lesson.refCode}
                </p>
                <p className="text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                  <strong>Ý chính:</strong> {lesson.summary}
                </p>
                {lesson.keyTakeaways[0] && (
                  <p className="text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                    <strong>Điểm nhớ nhanh:</strong> {lesson.keyTakeaways[0]}
                  </p>
                )}
                <p className="text-[#1f4a3c] dark:text-[#89bda8] leading-relaxed">
                  <strong>Thực tập 5 phút:</strong> {lesson.dailyPractice.title}
                </p>
              </div>
            )}
          </div>

          {/* Quiet book-style Pāli–Vietnamese inline glossary line */}
          {relatedTerms.some((t) => t.pali) && (
            <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c] no-justify">
              <span className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] mr-2">
                Thuật ngữ:
              </span>
              {relatedTerms
                .filter((t) => t.pali)
                .slice(0, 6)
                .map((term, idx) => {
                  const selected = activeTerm?.id === term.id;
                  return (
                    <span key={term.id}>
                      {idx > 0 && (
                        <span className="mx-2 text-[#cfc8bc] dark:text-[#3a403a]" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setActiveTerm((cur) =>
                            cur?.id === term.id ? null : term
                          )
                        }
                        className={`inline cursor-pointer transition-colors underline decoration-dotted underline-offset-4 ${
                          selected
                            ? "text-[#1f4a3c] dark:text-[#89bda8] font-semibold decoration-[#1f4a3c] dark:decoration-[#89bda8]"
                            : "text-[#1e1d1a] dark:text-[#d6d1c7] decoration-[#c4bba9] dark:decoration-[#4a5049] hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                        }`}
                      >
                        {term.termVi}{" "}
                        <span className="font-serif italic text-[#8a6a33] dark:text-[#c9a96e]">
                          ({term.pali})
                        </span>
                      </button>
                    </span>
                  );
                })}
            </p>
          )}

          {/* 1. Concise Summary */}
          <section
            id="sec-summary"
            className="scroll-mt-24 p-4 sm:p-7 rounded-xl bg-[#f2efe9] dark:bg-[#1f2320] space-y-2.5"
          >
            <h2 className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
              Tóm tắt cốt lõi
            </h2>
            <p className={`prose-reading text-[#1e1d1a] dark:text-[#ece8e1] ${bodySizeClass}`}>
              <InteractiveGlossaryText
                text={lesson.summary}
                termIds={lesson.termIds}
                savedNotes={savedPassageNotes}
                onOpenJournal={onOpenJournal}
              />
            </p>
          </section>

          {/* 2. Scriptural Excerpt with Highlight, Parallel View, Verse Mode & 2-Translation Comparison */}
          <section
            id="sec-excerpt"
            className={`scroll-mt-24 py-5 sm:py-6 px-4 -mx-1 sm:-mx-4 rounded-xl border-y border-[#e4dfd6] dark:border-[#2a2f2b] space-y-4 transition-colors ${
              lessonNote.highlights.includes("excerpt")
                ? "bg-[#f8f3e3] dark:bg-[#272318]"
                : ""
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890] no-justify min-w-0 truncate">
                  {lesson.excerptLabel}
                </p>
                <div className="flex items-center gap-3 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowQuoteCard(true)}
                    className="inline-flex items-center gap-1 font-medium text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Thẻ ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleHighlight("excerpt", lesson.excerptVi)}
                    className="inline-flex items-center gap-1 font-medium text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    <Highlighter className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {quoteSavedKey === "excerpt"
                        ? "Đã lưu"
                        : lessonNote.highlights.includes("excerpt")
                        ? "Đã tô sáng"
                        : "Tô sáng"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 max-w-full">
                <div
                  role="tablist"
                  aria-label="Chế độ hiển thị đoạn kinh"
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] max-w-full"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!verseMode && !activeCompareLabel}
                    onClick={() => {
                      setVerseMode(false);
                      setParallelView(false);
                      setHanPaliMode(false);
                      setVnCompareMode("off");
                      setCompareMenuOpen(false);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !verseMode && !activeCompareLabel
                        ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                    }`}
                  >
                    Giản dị
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={verseMode}
                    onClick={() => {
                      setVerseMode(true);
                      setParallelView(false);
                      setHanPaliMode(false);
                      setVnCompareMode("off");
                      setCompareMenuOpen(false);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      verseMode
                        ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                    }`}
                  >
                    <AlignCenter className="w-3 h-3" />
                    <span>Câu kệ</span>
                  </button>

                  {hasCompareOptions && (
                    <div className="relative" ref={compareMenuRef}>
                      <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={compareMenuOpen}
                        onClick={() => setCompareMenuOpen((o) => !o)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          activeCompareLabel
                            ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                            : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                        }`}
                      >
                        <Columns2 className="w-3 h-3" />
                        <span>{activeCompareLabel ?? "Đối chiếu"}</span>
                        <ChevronDown
                          className={`w-3 h-3 transition-transform duration-150 ${
                            compareMenuOpen ? "rotate-180" : "opacity-70"
                          }`}
                        />
                      </button>

                      {compareMenuOpen && (
                        <div
                          role="menu"
                          aria-label="Chọn chế độ đối chiếu bản dịch"
                          className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] rounded-xl border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] shadow-lg py-1.5 z-30"
                        >
                          {hasPaliParallel && (
                            <button
                              type="button"
                              role="menuitemradio"
                              aria-checked={parallelView}
                              onClick={() => {
                                setParallelView(true);
                                setHanPaliMode(false);
                                setVerseMode(false);
                                setVnCompareMode("off");
                                setCompareMenuOpen(false);
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span>Song song Pāli</span>
                              {parallelView && (
                                <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                              )}
                            </button>
                          )}
                          {hanPali && (
                            <button
                              type="button"
                              role="menuitemradio"
                              aria-checked={hanPaliMode}
                              onClick={() => {
                                setHanPaliMode(true);
                                setParallelView(false);
                                setVerseMode(false);
                                setVnCompareMode("off");
                                setCompareMenuOpen(false);
                              }}
                              className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span>Hán ↔ Pāli</span>
                              {hanPaliMode && (
                                <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                              )}
                            </button>
                          )}
                          {vnComparison && (
                            <>
                              <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={vnCompareMode === "traditional"}
                                onClick={() => {
                                  setVnCompareMode("traditional");
                                  setParallelView(false);
                                  setHanPaliMode(false);
                                  setVerseMode(false);
                                  setCompareMenuOpen(false);
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center justify-between gap-2 cursor-pointer"
                              >
                                <span>Bản truyền thống</span>
                                {vnCompareMode === "traditional" && (
                                  <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                                )}
                              </button>
                              <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={vnCompareMode === "compare"}
                                onClick={() => {
                                  setVnCompareMode("compare");
                                  setParallelView(false);
                                  setHanPaliMode(false);
                                  setVerseMode(false);
                                  setCompareMenuOpen(false);
                                }}
                                className="w-full px-3.5 py-2 text-left text-xs text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] flex items-center justify-between gap-2 cursor-pointer"
                              >
                                <span>Đối chiếu 2 bản</span>
                                {vnCompareMode === "compare" && (
                                  <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {hanPaliMode && hanPali ? (
              <div className="space-y-5 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2.5 md:pr-5 md:border-r border-[#e4dfd6] dark:border-[#2a2f2b]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                        {hanPali.paliSourceLabel}
                      </p>
                      <span className="font-mono text-[10.5px] text-[#868178]">
                        {hanPali.paliRef}
                      </span>
                    </div>
                    <blockquote
                      className={`${fontFamClass} italic text-[#1e1d1a] dark:text-[#f0ece4] ${
                        fontSize === "large"
                          ? `text-[18px] ${leadingClass}`
                          : `text-[16px] leading-[1.85]`
                      }`}
                    >
                      “{hanPali.paliViText}”
                    </blockquote>
                    {hanPali.paliOriginalHint && (
                      <p className="font-serif italic text-xs text-[#5c5952] dark:text-[#9c9890] leading-relaxed pt-1">
                        {hanPali.paliOriginalHint}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-4 md:pt-0 border-t md:border-t-0 border-[#e4dfd6] dark:border-[#2a2f2b]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
                        {hanPali.hanSourceLabel}
                      </p>
                      <span className="font-mono text-[10.5px] text-[#868178]">
                        {hanPali.hanRef}
                      </span>
                    </div>
                    <blockquote
                      className={`${fontFamClass} italic text-[#1e1d1a] dark:text-[#f0ece4] ${
                        fontSize === "large"
                          ? `text-[18px] ${leadingClass}`
                          : `text-[16px] leading-[1.85]`
                      }`}
                    >
                      “{hanPali.hanViText}”
                    </blockquote>
                    {hanPali.hanOriginalHint && (
                      <p className="text-xs text-[#5c5952] dark:text-[#9c9890] leading-relaxed pt-1 tracking-[0.02em]">
                        {hanPali.hanOriginalHint}
                      </p>
                    )}
                  </div>
                </div>

                {hanPali.termDiffs.length > 0 && (
                  <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] space-y-2">
                    <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890] no-justify">
                      Đối chiếu thuật ngữ then chốt
                    </p>
                    <div
                      className={`divide-y divide-[#e4dfd6]/70 dark:divide-[#2a2f2b] ${
                        hanPali.termDiffs.length > 5
                          ? "max-h-[240px] overflow-y-auto overscroll-contain scroll-thin pr-1"
                          : ""
                      }`}
                    >
                      {hanPali.termDiffs.map((diff, idx) => (
                        <div
                          key={idx}
                          className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 text-xs leading-relaxed"
                        >
                          <span className="sm:col-span-3 font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                            {diff.hanViet}
                          </span>
                          <span className="sm:col-span-3 font-serif italic text-[#1f4a3c] dark:text-[#89bda8]">
                            {diff.paliTerm}
                          </span>
                          <span className="sm:col-span-6 text-[#5c5952] dark:text-[#a8a49c] text-justify">
                            {diff.note}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-[11px] text-[#5c5952] dark:text-[#a8a49c]">
                  <p className="italic leading-relaxed">
                    {hanPali.comparisonNote}{" "}
                    <span className="opacity-80">
                      (Lược dịch đối chiếu phục vụ học tập.)
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyHanPali}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    {hanPaliCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã sao chép đối chiếu</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Sao chép đối chiếu</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : vnCompareMode === "compare" && vnComparison ? (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="p-4 rounded-xl bg-[#faf8f4] dark:bg-[#161816] border border-[#e4dfd6] dark:border-[#2a2f2b] space-y-2">
                    <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                      {vnComparison.plainLabel}
                    </p>
                    <blockquote className={`${fontFamClass} text-[16px] leading-[1.82] text-[#1e1d1a] dark:text-[#f0ece4]`}>
                      “{vnComparison.plainVi}”
                    </blockquote>
                  </div>
                  <div className="p-4 rounded-xl bg-[#faf8f4] dark:bg-[#161816] border border-[#e4dfd6] dark:border-[#2a2f2b] space-y-2">
                    <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
                      {vnComparison.traditionalLabel}
                    </p>
                    <blockquote className={`${fontFamClass} italic text-[16px] leading-[1.82] text-[#2b2926] dark:text-[#dbd6ce]`}>
                      “{vnComparison.traditionalVi}”
                    </blockquote>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c] italic">
                  Ghi chú đối chiếu: {vnComparison.comparisonNote}
                </p>
              </div>
            ) : vnCompareMode === "traditional" && vnComparison ? (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
                  {vnComparison.traditionalLabel}
                </p>
                <blockquote
                  className={`${fontFamClass} italic text-[#1e1d1a] dark:text-[#f0ece4] ${maxWidthClass} whitespace-pre-line ${
                    fontSize === "large"
                      ? `text-[20px] ${leadingClass}`
                      : `text-[18px] ${leadingClass}`
                  }`}
                >
                  “{vnComparison.traditionalVi}”
                </blockquote>
                <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] italic">
                  {vnComparison.comparisonNote}
                </p>
              </div>
            ) : verseMode ? (
              <div className="py-8 px-4 sm:px-8 text-center space-y-4 rounded-xl bg-[#faf8f4]/80 dark:bg-[#1d1f1d]/70">
                <div
                  aria-hidden="true"
                  className="w-8 h-px mx-auto bg-[#8a6a33]/50 dark:bg-[#c9a96e]/50"
                />
                <blockquote
                  className={`${fontFamClass} text-center mx-auto max-w-[46ch] italic text-[#1e1d1a] dark:text-[#f0ece4] whitespace-pre-line ${
                    fontSize === "large"
                      ? "text-[22px] leading-[2.15]"
                      : "text-[20px] leading-[2.05]"
                  }`}
                  style={{ textAlign: "center" }}
                >
                  {lesson.excerptVi
                    .replace(/([;.]\s+)/g, "$1\n")
                    .trim()}
                </blockquote>
                {lesson.excerptPali && (
                  <p
                    className="text-xs sm:text-[13px] font-serif italic text-[#8a6a33] dark:text-[#c9a96e] max-w-[50ch] mx-auto leading-relaxed pt-2"
                    style={{ textAlign: "center" }}
                  >
                    {lesson.excerptPali}
                  </p>
                )}
              </div>
            ) : parallelView ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                <div className="space-y-2 pr-0 md:pr-4 md:border-r border-[#e4dfd6] dark:border-[#2a2f2b]">
                  <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                    Bản dịch tiếng Việt
                  </p>
                  <blockquote
                    className={`${fontFamClass} italic text-[#1e1d1a] dark:text-[#f0ece4] whitespace-pre-line ${
                      fontSize === "large"
                        ? `text-[19px] ${leadingClass}`
                        : `text-[17px] ${leadingClass}`
                    }`}
                  >
                    “<InteractiveGlossaryText
                      text={lesson.excerptVi}
                      termIds={lesson.termIds}
                      savedNotes={savedPassageNotes}
                      onOpenJournal={onOpenJournal}
                    />”
                  </blockquote>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
                    {lesson.excerptPali
                      ? "Nguyên văn Pāli / thuật ngữ gốc"
                      : "Thuật ngữ gốc & đối chiếu"}
                  </p>
                  {lesson.excerptPali && (
                    <p className="font-serif italic text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce] whitespace-pre-line">
                      <InteractiveGlossaryText
                        text={lesson.excerptPali}
                        savedNotes={savedPassageNotes}
                        onOpenJournal={onOpenJournal}
                        plainOnly
                      />
                    </p>
                  )}
                  {PALI_COMPARISON_NOTES[lesson.id] && (
                    <ul className="space-y-2 text-xs leading-relaxed">
                      {PALI_COMPARISON_NOTES[lesson.id].map((item) => (
                        <li key={item.term} className="text-[#5c5952] dark:text-[#a8a49c]">
                          <strong className="font-serif italic text-[#1e1d1a] dark:text-[#ece8e1]">
                            {item.term}
                          </strong>{" "}
                          → <span className="text-[#1f4a3c] dark:text-[#89bda8]">{item.plainVi}</span>
                          : {item.nuance}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <>
                <blockquote
                  className={`${fontFamClass} italic text-[#1e1d1a] dark:text-[#f0ece4] ${maxWidthClass} whitespace-pre-line ${
                    fontSize === "large"
                      ? `text-[20px] ${leadingClass}`
                      : `text-[18px] ${leadingClass}`
                  }`}
                >
                  “<InteractiveGlossaryText
                    text={lesson.excerptVi}
                    termIds={lesson.termIds}
                    savedNotes={savedPassageNotes}
                    onOpenJournal={onOpenJournal}
                  />”
                </blockquote>
                {lesson.excerptPali && (
                  <p className="text-xs sm:text-[13px] font-serif text-[#5c5952] dark:text-[#9c9890] leading-relaxed max-w-[65ch]">
                    Nguyên văn Pāli trích yếu:{" "}
                    <em>
                      <InteractiveGlossaryText
                        text={lesson.excerptPali}
                        savedNotes={savedPassageNotes}
                        onOpenJournal={onOpenJournal}
                        plainOnly
                      />
                    </em>
                  </p>
                )}
              </>
            )}

            {!parallelView && PALI_COMPARISON_NOTES[lesson.id] && (
              <div className="pt-3 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] space-y-2.5">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  {lesson.excerptPali
                    ? "Đối chiếu bản dịch giản dị & thuật ngữ gốc Pāli"
                    : "Đối chiếu thuật ngữ gốc & ý nghĩa gần gũi"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PALI_COMPARISON_NOTES[lesson.id].map((item) => (
                    <div
                      key={item.term}
                      className="p-3.5 rounded-lg bg-[#f2efe9]/70 dark:bg-[#1f2320] space-y-1 text-xs leading-relaxed"
                    >
                      <p className="text-[#1e1d1a] dark:text-[#ece8e1]">
                        <span className="font-serif italic font-semibold">
                          {item.term}
                        </span>{" "}
                        <span aria-hidden="true">→</span>{" "}
                        <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                          {item.plainVi}
                        </span>
                      </p>
                      <p className="text-[#5c5952] dark:text-[#a8a49c]">
                        {item.nuance}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {showQuoteCard && (
            <QuoteCardModal
              quote={lesson.excerptVi}
              sourceTitle={lesson.title}
              refCode={lesson.refCode}
              onClose={() => setShowQuoteCard(false)}
            />
          )}

          {/* 3. Teacher Explanation with Inline Highlights & Margin Notes */}
          <section id="sec-lecture" className="scroll-mt-24 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Giải thích ý nghĩa & Bài giảng dễ hiểu
            </h2>
            <div className="space-y-1.5 pt-0.5">
              {lesson.teacherExplanation.map((para, idx) => {
                const key = `p-${idx}`;
                const isHighlighted = lessonNote.highlights.includes(key);
                const savedParaNote = lessonNote.notes[key];
                const isEditing = editingParaKey === key;

                return (
                  <div key={key} className="space-y-1.5">
                    <div
                      className={`rounded-lg px-2.5 sm:px-3 py-1 -mx-2.5 sm:-mx-3 transition-colors ${
                        isHighlighted
                          ? "bg-[#f8f3e3] dark:bg-[#272318]"
                          : "hover:bg-[#f2efe9]/45 dark:hover:bg-[#1f2320]/45"
                      }`}
                    >
                      <p
                        className={`prose-reading text-[#2b2926] dark:text-[#dbd6ce] ${bodySizeClass}`}
                      >
                        <InteractiveGlossaryText
                          text={para}
                          termIds={lesson.termIds}
                          savedNotes={savedPassageNotes}
                          onOpenJournal={onOpenJournal}
                        />
                        <span className="inline-flex items-center gap-1 ml-2 align-middle no-justify">
                          <button
                            type="button"
                            onClick={() => handleToggleHighlight(key, para)}
                            title={
                              quoteSavedKey === key
                                ? "Đã lưu vào Sổ tay"
                                : isHighlighted
                                ? "Bỏ tô sáng câu này"
                                : "Tô sáng câu này"
                            }
                            aria-label={
                              quoteSavedKey === key
                                ? "Đã lưu vào Sổ tay"
                                : isHighlighted
                                ? "Bỏ tô sáng câu này"
                                : "Tô sáng câu này"
                            }
                            aria-pressed={isHighlighted}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isHighlighted
                                ? "text-[#8a6a33] dark:text-[#c9a96e]"
                                : "text-[#868178]/75 dark:text-[#9c9890]/75 hover:text-[#8a6a33] dark:hover:text-[#c9a96e]"
                            }`}
                          >
                            <Highlighter className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              isEditing ? setEditingParaKey(null) : openParaNote(key)
                            }
                            title={savedParaNote ? "Sửa ghi chú đoạn" : "Ghi chú lề"}
                            aria-label={
                              savedParaNote ? "Sửa ghi chú đoạn" : "Ghi chú lề"
                            }
                            aria-expanded={isEditing}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              savedParaNote || isEditing
                                ? "text-[#1f4a3c] dark:text-[#89bda8]"
                                : "text-[#868178]/75 dark:text-[#9c9890]/75 hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                            }`}
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </p>
                    </div>

                    {savedParaNote && !isEditing && (
                      <div className="ml-2 sm:ml-4 p-3.5 rounded-lg bg-[#f4f7f5] dark:bg-[#1a221e] border border-[#dce6df] dark:border-[#2c3a32] text-xs sm:text-sm text-[#1f4a3c] dark:text-[#a8cfc0] leading-relaxed">
                        <span className="font-medium">Ghi chú của bạn: </span>
                        {savedParaNote}
                      </div>
                    )}

                    {isEditing && (
                      <div className="ml-2 sm:ml-4 p-4 rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#1b1f1c] space-y-2.5">
                        <textarea
                          value={paraDraft}
                          onChange={(e) => setParaDraft(e.target.value)}
                          rows={2}
                          maxLength={500}
                          placeholder="Ghi ngắn suy nghĩ hoặc ví dụ của riêng bạn cho đoạn này..."
                          className="w-full px-3 py-2 text-sm rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingParaKey(null)}
                            className="px-3 py-1.5 text-xs text-[#5c5952] dark:text-[#9c9890] cursor-pointer"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => saveParaNote(key)}
                            className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] cursor-pointer"
                          >
                            Lưu ghi chú
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Ba điểm ngắn dễ nhớ
              </h3>
              <ul className="space-y-2 text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
                {lesson.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] mt-1.5 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. Misconceptions vs Right Practice */}
          <section
            id="sec-misconceptions"
            className="scroll-mt-24 space-y-5 pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b]"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Hiểu sai thường gặp & Cách nhìn đúng
            </h2>

            <div className="space-y-4">
              {lesson.misconceptions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#8b4531] dark:text-[#d88f7a]">
                      Dễ hiểu nhầm
                    </p>
                    <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                      {item.wrongThought}
                    </p>
                    <p className="text-xs text-[#5c5952] dark:text-[#9c9890] leading-relaxed">
                      Hệ quả thực hành: {item.wrongPractice}
                    </p>
                  </div>
                  <div className="space-y-2 md:border-l md:border-[#e4dfd6] md:dark:border-[#2a2f2b] md:pl-6">
                    <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      Hiểu đúng & thực tập lành
                    </p>
                    <p className="text-sm text-[#2b2926] dark:text-[#dbd6ce] leading-relaxed">
                      {item.rightUnderstanding}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Daily Practice Exercise — compact, interactive checklist & collapsible reflection drawer */}
          {(() => {
            const totalSteps = lesson.dailyPractice.steps.length;
            const validChecked = checkedSteps.filter(
              (i) => i >= 0 && i < totalSteps
            );
            const doneSteps = validChecked.length;
            const stepsPct =
              totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
            const allStepsDone = totalSteps > 0 && doneSteps === totalSteps;
            const hasDraft = Boolean(note.trim() || application.trim());

            return (
              <section
                id="sec-practice"
                className="scroll-mt-24 p-4 sm:p-6 rounded-xl border border-[#1f4a3c]/25 dark:border-[#78ad98]/30 bg-[#f4f7f5] dark:bg-[#1a221e] space-y-3.5"
              >
                {/* Header row: label + duration + live step counter */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                        Bài thực tập hôm nay
                      </p>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1f4a3c] dark:text-[#89bda8] bg-[#1f4a3c]/10 dark:bg-[#78ad98]/15 px-1.5 py-0.5 rounded">
                          <Check className="w-3 h-3" />
                          <span>Đã xong</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-[#5c5952] dark:text-[#a8a49c] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 opacity-75" />
                        <span>{lesson.dailyPractice.duration}</span>
                      </span>
                      <span aria-hidden="true" className="opacity-40">
                        ·
                      </span>
                      <span
                        className={
                          allStepsDone
                            ? "font-mono font-medium text-[#1f4a3c] dark:text-[#89bda8]"
                            : "font-mono"
                        }
                      >
                        {doneSteps}/{totalSteps} bước
                      </span>
                    </div>
                  </div>

                  <h2 className="font-serif text-xl sm:text-[22px] font-semibold leading-snug text-[#1e1d1a] dark:text-[#ece8e1]">
                    {lesson.dailyPractice.title}
                  </h2>

                  {/* Thin step-completion rail */}
                  <div
                    className="h-[2px] w-full rounded-full bg-[#1f4a3c]/15 dark:bg-[#78ad98]/15 overflow-hidden"
                    role="progressbar"
                    aria-valuenow={doneSteps}
                    aria-valuemin={0}
                    aria-valuemax={totalSteps}
                    aria-label="Tiến độ các bước thực tập hôm nay"
                  >
                    <div
                      className="h-full bg-[#1f4a3c] dark:bg-[#6fa892] transition-all duration-300 ease-out"
                      style={{ width: `${stepsPct}%` }}
                    />
                  </div>
                </div>

                {/* Interactive checkable steps */}
                <div
                  role="group"
                  aria-label="Các bước thực tập"
                  className="divide-y divide-[#1f4a3c]/12 dark:divide-[#78ad98]/15"
                >
                  {lesson.dailyPractice.steps.map((step, i) => {
                    const checked = validChecked.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => togglePracticeStep(i)}
                        className="w-full py-2.5 flex items-start gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1f4a3c] rounded-md"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-[5px] shrink-0 flex items-center justify-center border transition-colors ${
                            checked
                              ? "bg-[#1f4a3c] border-[#1f4a3c] dark:bg-[#2f6b57] dark:border-[#2f6b57] text-[#faf8f4]"
                              : "bg-white dark:bg-[#161816] border-[#1f4a3c]/30 dark:border-[#78ad98]/35 text-[#1f4a3c] dark:text-[#89bda8] group-hover:border-[#1f4a3c]"
                          }`}
                        >
                          {checked ? (
                            <Check className="w-3.5 h-3.5 stroke-[2.4]" />
                          ) : (
                            <span className="font-mono text-[10px] font-semibold tabular-nums leading-none">
                              {i + 1}
                            </span>
                          )}
                        </span>
                        <span
                          className={`text-[14.5px] leading-[1.58] transition-colors ${
                            checked
                              ? "text-[#5c5952] dark:text-[#9c9890] line-through decoration-[#1f4a3c]/35 dark:decoration-[#78ad98]/35"
                              : "text-[#2b2926] dark:text-[#dbd6ce] group-hover:text-[#1e1d1a] dark:group-hover:text-[#ece8e1]"
                          }`}
                        >
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Reflection prompt + compact action row + collapsible drawer */}
                <div className="pt-3.5 border-t border-[#1f4a3c]/15 dark:border-[#78ad98]/20 space-y-3">
                  <p className="text-[13.5px] font-serif italic leading-relaxed text-[#3a3732] dark:text-[#cfc9be]">
                    <span className="not-italic font-sans text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] mr-1.5">
                      Soi lại cuối ngày:
                    </span>
                    {lesson.dailyPractice.reflectionPrompt}
                  </p>

                  {practiceNoteOpen && (
                    <div className="space-y-2.5 pt-0.5">
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                            e.preventDefault();
                            handleSave();
                          }
                        }}
                        rows={2}
                        placeholder="Điều mình tâm đắc từ bài kinh này... (có thể để trống)"
                        aria-label="Ghi chú bài học"
                        className="w-full rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3 py-2 text-[13.5px] leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <input
                          type="text"
                          value={application}
                          onChange={(e) => setApplication(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSave();
                            }
                          }}
                          placeholder="Một việc nhỏ mình sẽ vận dụng hôm nay..."
                          aria-label="Việc vận dụng trong ngày"
                          className="flex-1 min-h-[38px] rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3 text-[13.5px] text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                        />
                        <span className="hidden sm:inline text-[11px] text-[#7a766e] dark:text-[#96928a] whitespace-nowrap shrink-0">
                          Ctrl+Enter để lưu
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setPracticeNoteOpen((o) => !o)}
                        aria-expanded={practiceNoteOpen}
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-[#1f4a3c]/25 dark:border-[#78ad98]/30 bg-white/75 dark:bg-[#161816]/70 hover:bg-white dark:hover:bg-[#1f2622] text-xs font-medium text-[#1f4a3c] dark:text-[#a8d0be] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <PenLine className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {practiceNoteOpen ? (
                            <>
                              <span className="sm:hidden">Thu gọn</span>
                              <span className="hidden sm:inline">Thu gọn ghi chép</span>
                            </>
                          ) : hasDraft ? (
                            <>
                              <span className="sm:hidden">Viết tiếp</span>
                              <span className="hidden sm:inline">Tiếp tục ghi chép</span>
                            </>
                          ) : (
                            "Ghi chép cảm nhận"
                          )}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 opacity-70 shrink-0 transition-transform duration-200 ${
                            practiceNoteOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={handleSave}
                        className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                        <span>
                          {isCompleted ? (
                            hasDraft || practiceNoteOpen ? (
                              <>
                                <span className="sm:hidden">Lưu ghi chép</span>
                                <span className="hidden sm:inline">Lưu thêm vào Sổ tay</span>
                              </>
                            ) : (
                              <>
                                <span className="sm:hidden">Ghi nhận lại</span>
                                <span className="hidden sm:inline">Ghi nhận lần thực tập</span>
                              </>
                            )
                          ) : hasDraft || practiceNoteOpen ? (
                            "Hoàn thành & Lưu"
                          ) : (
                            "Hoàn thành"
                          )}
                        </span>
                      </button>
                    </div>

                    {savedNotice && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                        <span>Đã lưu vào Sổ tay.</span>
                        {onOpenJournal && (
                          <button
                            type="button"
                            onClick={onOpenJournal}
                            className="underline underline-offset-2 hover:opacity-80 cursor-pointer whitespace-nowrap"
                          >
                            Mở Sổ tay →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* 6. Academic Sources, Scholarly Consensus % & Citation */}
          {(() => {
            const confTone = getConfidenceTone(academicMeta.confidencePct);
            return (
              <section
                id="sec-sources"
                className="scroll-mt-24 rounded-xl border border-[#e4dfd6] dark:border-[#2e322e] bg-[#f6f3ed]/75 dark:bg-[#222522] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setSourcesOpen((o) => !o)}
                  aria-expanded={sourcesOpen}
                  aria-controls="sec-sources-panel"
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#ede8df]/55 dark:hover:bg-[#292d29]/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1f4a3c]"
                >
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <h2 className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                      Nguồn dẫn &amp; Mức độ tin cậy học thuật
                    </h2>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono tabular-nums font-medium border ${confTone.badge}`}
                    >
                      ~{academicMeta.confidencePct}% đồng thuận
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#868178] shrink-0 transition-transform duration-200 ${
                      sourcesOpen ? "rotate-180 text-[#8a6a33] dark:text-[#c9a96e]" : ""
                    }`}
                  />
                </button>

                {sourcesOpen && (
                <div
                  id="sec-sources-panel"
                  className="px-5 sm:px-7 pb-6 pt-1 space-y-5 border-t border-[#e4dfd6] dark:border-[#2e322e]"
                >
                  <div className="space-y-3 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#5c5952] dark:text-[#a8a49c] min-w-0 truncate">
                        Ước lượng đồng thuận học thuật
                      </span>

                      <button
                        type="button"
                        onClick={handleCopyCitation}
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1c1e1c] text-xs font-medium text-[#1e1d1a] dark:text-[#d6d1c7] hover:border-[#1f4a3c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {citationCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                            <span>Đã sao chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Sao chép trích dẫn</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Quiet hairline confidence meter */}
                    <div
                      role="progressbar"
                      aria-valuenow={academicMeta.confidencePct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Ước lượng mức độ đồng thuận học thuật"
                      className="h-1 w-full rounded-full bg-[#e4dfd6] dark:bg-[#313631] overflow-hidden"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${confTone.bar}`}
                        style={{ width: `${academicMeta.confidencePct}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                  <strong className="text-[#1e1d1a] dark:text-[#d6d1c7]">
                    {academicMeta.confidenceLabel}:
                  </strong>{" "}
                  {academicMeta.basisNote}{" "}
                  <span className="italic">
                    (Tỷ lệ % là ước lượng đồng thuận nghiên cứu hiện đại về văn bản & truyền thừa, không phải xác suất toán học tuyệt đối.)
                  </span>
                </p>

                {/* Detailed 3-axis breakdown for advanced lessons */}
                {academicMeta.breakdown && academicMeta.breakdown.length > 0 && (
                  <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2e322e] space-y-3">
                    <h3 className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
                      Phân tích 3 tiêu chí học thuật
                    </h3>
                    <div className="space-y-3">
                      {academicMeta.breakdown.map((axis) => {
                        const axisTone = getConfidenceTone(axis.pct);
                        return (
                          <div key={axis.label} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-3 text-xs">
                              <span className="font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
                                {axis.label}
                              </span>
                              <span
                                className={`font-mono tabular-nums font-medium shrink-0 ${axisTone.text}`}
                              >
                                ~{axis.pct}%
                              </span>
                            </div>
                            <div className="h-[3px] w-full rounded-full bg-[#e4dfd6] dark:bg-[#313631] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${axisTone.bar}`}
                                style={{ width: `${axis.pct}%` }}
                              />
                            </div>
                            <p className="text-[11px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                              {axis.note}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Original canonical sources */}
                {academicMeta.originalSources &&
                  academicMeta.originalSources.length > 0 && (
                    <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2e322e] space-y-2.5">
                      <h3 className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
                        Trích dẫn nguồn kinh điển gốc
                      </h3>
                      <div
                        className={`divide-y divide-[#e4dfd6]/70 dark:divide-[#2e322e] ${
                          academicMeta.originalSources.length > 5
                            ? "max-h-[270px] overflow-y-auto overscroll-contain scroll-thin pr-1"
                            : ""
                        }`}
                      >
                        {academicMeta.originalSources.map((src, idx) => (
                          <div
                            key={idx}
                            className="py-2.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-4"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
                                <span className="font-mono font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                                  {src.ref}
                                </span>
                                <span className="text-[#868178]">·</span>
                                <span className="font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
                                  {src.edition}
                                </span>
                              </div>
                              <p className="text-[11px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                                {src.note}
                              </p>
                            </div>
                            {src.url && (
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                              >
                                <span>Tra cứu gốc</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Content layer separation */}
                {academicMeta.layers && (
                  <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2e322e] space-y-2">
                    <h3 className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
                      Phân biệt lớp nội dung
                    </h3>
                    <dl className="space-y-1.5 text-[11px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                      <div className="flex flex-col sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-[#1f4a3c] dark:text-[#89bda8] sm:w-32 shrink-0">
                          Nguyên văn kinh:
                        </dt>
                        <dd>{academicMeta.layers.canonical}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-[#8a6a33] dark:text-[#c9a96e] sm:w-32 shrink-0">
                          Học thuật / chú giải:
                        </dt>
                        <dd>{academicMeta.layers.scholarlyNote}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:gap-2">
                        <dt className="font-semibold text-[#45423c] dark:text-[#d6d1c7] sm:w-32 shrink-0">
                          Biên soạn ứng dụng:
                        </dt>
                        <dd>{academicMeta.layers.adaptation}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                <div className="pt-3 border-t border-[#e4dfd6] dark:border-[#2e322e] space-y-2.5">
                  <h3 className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
                    Nguồn &amp; tài liệu tham khảo
                  </h3>
                  {(lesson.traditionNote || lesson.sourceNote) && (
                    <div className="space-y-2 text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                      {lesson.traditionNote && <p>{lesson.traditionNote}</p>}
                      {lesson.sourceNote && <p>{lesson.sourceNote}</p>}
                    </div>
                  )}
                  <ul className="space-y-1 text-xs text-[#2b2926] dark:text-[#c7c2b8] list-disc pl-4">
                    {academicMeta.references.map((ref, idx) => (
                      <li key={idx}>{ref}</li>
                    ))}
                  </ul>
                </div>

                <p className="text-[11px] font-mono leading-relaxed text-[#5c5952] dark:text-[#9c9890] pt-2.5 border-t border-[#e4dfd6] dark:border-[#2e322e] no-justify">
                  {academicMeta.citation}
                </p>
                </div>
                )}
              </section>
            );
          })()}

          {/* Next Lesson Navigation */}
          {nextLesson && (
            <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0 flex-1">
                <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                  Bài học tiếp theo trong lộ trình
                </p>
                <p className="font-serif text-base sm:text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  {nextLesson.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Mở bài kế</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </article>
      </div>

      {/* Inline Quick Term Lookup Modal */}
      {activeTerm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setActiveTerm(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="term-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-4 sm:p-7 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e] font-medium">
                  {activeTerm.category}
                </p>
                <h3
                  id="term-dialog-title"
                  className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
                >
                  {activeTerm.termVi}
                </h3>
                <p className="text-xs text-[#5c5952] dark:text-[#9c9890] mt-0.5">
                  {[
                    activeTerm.pali ? `P: ${activeTerm.pali}` : null,
                    activeTerm.sanskrit ? `S: ${activeTerm.sanskrit}` : null,
                    activeTerm.hanViet ? `H: ${activeTerm.hanViet}` : null,
                    activeTerm.english ? `E: ${activeTerm.english}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                aria-label="Đóng cửa sổ từ vựng"
                className="p-2 rounded-lg text-[#5c5952] hover:bg-[#e4dfd6]/50 dark:hover:bg-[#2a2f2b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
              {activeTerm.plainExplanation}
            </p>
            <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#b4b0a8]">
              <strong className="text-[#1e1d1a] dark:text-[#ece8e1]">Ví dụ đời sống: </strong>
              {activeTerm.dailyExample}
            </p>
            <p className="text-xs leading-relaxed text-[#8b4531] dark:text-[#d88f7a] pt-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
              <strong>Lưu ý tránh hiểu nhầm: </strong>
              {activeTerm.commonMisconception}
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => onToggleSaveTerm(activeTerm.id)}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer whitespace-nowrap"
              >
                <Bookmark
                  className="w-3.5 h-3.5 shrink-0"
                  fill={savedTermIds.includes(activeTerm.id) ? "currentColor" : "none"}
                />
                <span>
                  {savedTermIds.includes(activeTerm.id)
                    ? "Đã lưu để ôn"
                    : "Lưu từ này"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] cursor-pointer whitespace-nowrap"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
