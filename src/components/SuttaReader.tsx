import { useEffect, useRef, useState } from "react";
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
  Loader2,
  Maximize2,
  MessageSquarePlus,
  Minimize2,
  Square,
  Volume2,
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
import {
  isBrowserSpeechSupported,
  speakWithBrowser,
  stopBrowserSpeech,
} from "../utils/browserSpeech";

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

type AudioSection = "excerpt" | "lecture";
type VoiceId = "Kore" | "Charon" | "Zephyr";

const VOICE_OPTIONS: { id: VoiceId; label: string }[] = [
  { id: "Kore", label: "Giọng ấm dịu" },
  { id: "Charon", label: "Giọng trầm tĩnh" },
  { id: "Zephyr", label: "Giọng sáng nhẹ" },
];

const SPEED_OPTIONS: { value: number; label: string }[] = [
  { value: 0.85, label: "0.85x" },
  { value: 1.0, label: "1.0x" },
  { value: 1.2, label: "1.2x" },
];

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

  // Vietnamese Audio Reading
  const [voice, setVoice] = useState<VoiceId>("Kore");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [loadingAudio, setLoadingAudio] = useState<AudioSection | null>(null);
  const [playingSection, setPlayingSection] = useState<AudioSection | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [failedAudioSection, setFailedAudioSection] =
    useState<AudioSection | null>(null);
  const [usingBrowserSpeech, setUsingBrowserSpeech] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    stopBrowserSpeech();
    setUsingBrowserSpeech(false);
    setPlayingSection(null);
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
    setAudioError(null);
    setFailedAudioSection(null);
    stopAudio();
  }, [lesson.id, lesson.excerptPali]);

  // Apply speed changes immediately while playing
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      stopBrowserSpeech();
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
    };
  }, []);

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

  const playSection = async (section: AudioSection) => {
    if (playingSection === section) {
      stopAudio();
      return;
    }

    stopAudio();
    setAudioError(null);
    setFailedAudioSection(null);

    const cacheKey = `${lesson.id}:${section}:${voice}`;
    const cachedUrl = audioCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      const audio = new Audio(cachedUrl);
      audio.playbackRate = playbackRate;
      audioRef.current = audio;
      setPlayingSection(section);
      audio.onended = () => setPlayingSection(null);
      audio.onerror = () => {
        setPlayingSection(null);
        setAudioError("Không thể phát âm thanh trên thiết bị này.");
      };
      await audio.play().catch(() => setPlayingSection(null));
      return;
    }

    const textToRead =
      section === "excerpt"
        ? `${lesson.title}. Tóm tắt cốt lõi: ${lesson.summary}. Trích yếu lời kinh: ${lesson.excerptVi}`
        : `Giải thích bài ${lesson.title}. ${lesson.teacherExplanation.join(" ")} Bài thực tập hôm nay: ${lesson.dailyPractice.title}. ${lesson.dailyPractice.steps.join(" ")}`;

    setLoadingAudio(section);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToRead, voice }),
      });

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.audioBase64) {
        setFailedAudioSection(section);
        setAudioError(
          data.error || "Chưa tạo được giọng đọc cho phần này. Bạn thử lại nhé."
        );
        return;
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
      const url = URL.createObjectURL(blob);
      audioCacheRef.current.set(cacheKey, url);

      const audio = new Audio(url);
      audio.playbackRate = playbackRate;
      audioRef.current = audio;
      setPlayingSection(section);
      audio.onended = () => setPlayingSection(null);
      audio.onerror = () => {
        setPlayingSection(null);
        setAudioError("Không thể phát đoạn âm thanh này.");
      };
      await audio.play().catch(() => setPlayingSection(null));
    } catch {
      setFailedAudioSection(section);
      setAudioError("Kết nối tạm gián đoạn khi tải giọng đọc tiếng Việt.");
    } finally {
      setLoadingAudio(null);
    }
  };

  const playSectionWithBrowserSpeech = (section: AudioSection) => {
    stopAudio();
    setAudioError(null);
    const textToRead =
      section === "excerpt"
        ? `${lesson.title}. Tóm tắt cốt lõi: ${lesson.summary}. Trích yếu lời kinh: ${lesson.excerptVi}`
        : `Giải thích bài ${lesson.title}. ${lesson.teacherExplanation.join(" ")} Bài thực tập hôm nay: ${lesson.dailyPractice.title}. ${lesson.dailyPractice.steps.join(" ")}`;
    setUsingBrowserSpeech(true);
    setPlayingSection(section);
    speakWithBrowser(textToRead, {
      rate: playbackRate,
      onEnd: () => {
        setUsingBrowserSpeech(false);
        setPlayingSection(null);
      },
      onError: (msg) => {
        setUsingBrowserSpeech(false);
        setPlayingSection(null);
        setAudioError(msg);
      },
    });
  };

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
    window.setTimeout(() => setSavedNotice(false), 4000);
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
          : "pt-6 pb-20"
      } space-y-8`}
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
        <button
          type="button"
          onClick={() => {
            if (focusMode) onToggleFocusMode();
            onBack();
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5c5952] dark:text-[#b4b0a8] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              focusMode
                ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
            }`}
          >
            {focusMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Thoát đọc tập trung</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Đọc tập trung</span>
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
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] hover:bg-[#183a2f] dark:hover:bg-[#3a7f68] transition-colors cursor-pointer whitespace-nowrap"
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

            <h1 className="font-serif text-3xl sm:text-[40px] leading-[1.18] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {lesson.title}
            </h1>
            <p className="text-sm text-[#5c5952] dark:text-[#9c9890] italic">
              {lesson.paliTitle} — {lesson.collection}
            </p>

            {/* Single-row Audio Bar (2 play buttons + 2 compact menu buttons) */}
            <div className="p-2 sm:p-2.5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-2">
              <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  disabled={loadingAudio !== null}
                  onClick={() => playSection("excerpt")}
                  title="Nghe tóm tắt & lời kinh"
                  className={`inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${
                    playingSection === "excerpt"
                      ? "bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4]"
                      : "border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]"
                  }`}
                >
                  {loadingAudio === "excerpt" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : playingSection === "excerpt" ? (
                    <Square className="w-3 h-3 fill-current shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                  )}
                  <span className="sm:hidden">
                    {playingSection === "excerpt" ? "Dừng" : "Lời kinh"}
                  </span>
                  <span className="hidden sm:inline">
                    {playingSection === "excerpt"
                      ? "Dừng lời kinh"
                      : "Tóm tắt & lời kinh"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={loadingAudio !== null}
                  onClick={() => playSection("lecture")}
                  title="Nghe bài giảng & thực tập"
                  className={`inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${
                    playingSection === "lecture"
                      ? "bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4]"
                      : "border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]"
                  }`}
                >
                  {loadingAudio === "lecture" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  ) : playingSection === "lecture" ? (
                    <Square className="w-3 h-3 fill-current shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                  )}
                  <span className="sm:hidden">
                    {playingSection === "lecture" ? "Dừng" : "Bài giảng"}
                  </span>
                  <span className="hidden sm:inline">
                    {playingSection === "lecture"
                      ? "Dừng bài giảng"
                      : "Bài giảng & thực tập"}
                  </span>
                </button>

                <div className="relative shrink-0 ml-auto">
                  <select
                    aria-label="Chọn giọng đọc"
                    title="Chọn giọng đọc"
                    value={voice}
                    onChange={(e) => {
                      stopAudio();
                      setVoice(e.target.value as VoiceId);
                    }}
                    className="appearance-none h-8 sm:h-9 pl-2.5 pr-6 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/60 focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/35 cursor-pointer truncate max-w-[116px] sm:max-w-none"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                </div>

                <div className="relative shrink-0">
                  <select
                    aria-label="Chọn tốc độ đọc"
                    title="Chọn tốc độ đọc"
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                    className="appearance-none h-8 sm:h-9 pl-2.5 pr-6 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-xs font-mono font-medium tabular-nums text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/60 focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/35 cursor-pointer"
                  >
                    {SPEED_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {usingBrowserSpeech && playingSection && (
                <p className="text-[11px] text-[#5c5952] dark:text-[#a8a49c] no-justify">
                  Đang đọc bằng giọng trình duyệt (vi-VN).
                </p>
              )}

              {audioError && (
                <div role="alert" className="space-y-1.5">
                  <p className="text-xs text-[#8b4531] dark:text-[#d88f7a] no-justify">
                    {audioError}
                  </p>
                  {failedAudioSection && isBrowserSpeechSupported() && (
                    <button
                      type="button"
                      onClick={() =>
                        playSectionWithBrowserSpeech(failedAudioSection)
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#1f4a3c]/40 dark:border-[#89bda8]/40 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/10 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Đọc bằng giọng trình duyệt</span>
                    </button>
                  )}
                </div>
              )}
            </div>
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

            {tocOpen && (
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
            className="scroll-mt-24 p-5 sm:p-7 rounded-xl bg-[#f2efe9] dark:bg-[#1f2320] space-y-2.5"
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890] no-justify">
                  {lesson.excerptLabel}
                </p>
                <div className="flex items-center gap-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowQuoteCard(true)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Thẻ ảnh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleHighlight("excerpt", lesson.excerptVi)}
                    className="inline-flex items-center gap-1.5 font-medium text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span>
                      {quoteSavedKey === "excerpt"
                        ? "Đã lưu trích dẫn"
                        : lessonNote.highlights.includes("excerpt")
                        ? "Đã tô sáng"
                        : "Tô sáng & lưu"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Chế độ hiển thị đoạn kinh"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622]"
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
                          className="absolute right-0 mt-2 w-48 rounded-xl border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] shadow-lg py-1.5 z-30"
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
            <div className="space-y-6 pt-1">
              {lesson.teacherExplanation.map((para, idx) => {
                const key = `p-${idx}`;
                const isHighlighted = lessonNote.highlights.includes(key);
                const savedParaNote = lessonNote.notes[key];
                const isEditing = editingParaKey === key;

                return (
                  <div key={key} className="space-y-2.5">
                    <div
                      className={`rounded-lg px-3 py-2 -mx-3 transition-colors ${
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
                  className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] grid grid-cols-1 md:grid-cols-2 gap-6"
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

          {/* 5. Daily Practice Exercise */}
          <section
            id="sec-practice"
            className="scroll-mt-24 p-6 sm:p-8 rounded-xl border border-[#1f4a3c]/25 dark:border-[#78ad98]/30 bg-[#f4f7f5] dark:bg-[#1a221e] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                Bài thực tập hôm nay
              </p>
              <span className="text-xs text-[#5c5952] dark:text-[#a8a49c] tabular-nums">
                {lesson.dailyPractice.duration}
              </span>
            </div>

            <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {lesson.dailyPractice.title}
            </h2>

            <ol className="space-y-3 text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
              {lesson.dailyPractice.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] mt-1 tabular-nums shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="pt-4 border-t border-[#1f4a3c]/15 dark:border-[#78ad98]/20 space-y-4">
              <p className="text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1]">
                Câu hỏi soi lại cuối ngày: {lesson.dailyPractice.reflectionPrompt}
              </p>

              <div className="space-y-3">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Điều mình tâm đắc từ bài kinh này... (có thể để trống)"
                  aria-label="Ghi chú bài học"
                  className="w-full rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3.5 py-2.5 text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                />
                <input
                  type="text"
                  value={application}
                  onChange={(e) => setApplication(e.target.value)}
                  placeholder="Một việc nhỏ mình sẽ vận dụng hôm nay..."
                  aria-label="Việc vận dụng trong ngày"
                  className="w-full min-h-[42px] rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3.5 text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isCompleted
                      ? "Lưu thêm ghi chép vào Sổ tay"
                      : "Hoàn thành & Lưu vào Sổ tay"}
                  </span>
                </button>

                {savedNotice && (
                  <span className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                    Đã ghi lại vào Sổ tay hôm nay.
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* 6. Academic Sources, Scholarly Consensus % & Citation */}
          {(() => {
            const confTone = getConfidenceTone(academicMeta.confidencePct);
            return (
              <section
                id="sec-sources"
                className="scroll-mt-24 p-5 sm:p-7 rounded-xl border border-[#e4dfd6] dark:border-[#2e322e] bg-[#f6f3ed]/75 dark:bg-[#222522] space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                        Nguồn dẫn & Mức độ tin cậy học thuật
                      </h2>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono tabular-nums font-medium border ${confTone.badge}`}
                      >
                        ~{academicMeta.confidencePct}% đồng thuận
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyCitation}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1c1e1c] text-xs font-medium text-[#1e1d1a] dark:text-[#d6d1c7] hover:border-[#1f4a3c] transition-colors cursor-pointer whitespace-nowrap"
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
              </section>
            );
          })()}

          {/* Next Lesson Navigation */}
          {nextLesson && (
            <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                  Bài học tiếp theo trong lộ trình
                </p>
                <p className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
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
            className="w-full max-w-lg rounded-xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 sm:p-7 space-y-4 shadow-xl"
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
                    activeTerm.pali ? `Pāli: ${activeTerm.pali}` : null,
                    activeTerm.sanskrit ? `Sanskrit: ${activeTerm.sanskrit}` : null,
                    activeTerm.hanViet ? `Hán: ${activeTerm.hanViet}` : null,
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

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onToggleSaveTerm(activeTerm.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
              >
                <Bookmark
                  className="w-3.5 h-3.5"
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
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] cursor-pointer"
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
