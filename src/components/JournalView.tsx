import { useEffect, useMemo, useRef, useState } from "react";
import {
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
  LogOut,
  Mail,
  Pencil,
  Plus,
  Printer,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { WEEKEND_REFLECTIONS } from "../data/focusPaths";
import { SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import {
  CustomFlashcard,
  JournalEntry,
  MoodType,
  SuttaLesson,
  UserProgress,
} from "../types/dharma";
import { exportProgressJson, formatViTime } from "../utils/storage";
import { exportJournalMarkdown } from "../utils/exportMarkdown";
import { formatSolarLunarHeader, getLunarMilestoneInfo } from "../utils/lunarDate";
import { FreeWriteModal } from "./FreeWriteModal";
import { GeminiNotebookPanel } from "./GeminiNotebookPanel";
import { MoodCheckCard } from "./MoodCheckCard";
import { MonthlyLetterModal } from "./MonthlyLetterModal";
import { PrintableBookletModal } from "./PrintableBookletModal";
import { QuoteCardModal } from "./QuoteCardModal";
import { RichText } from "./RichText";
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
    tag?: string
  ) => void;
  onUpdateEntry: (
    id: string,
    patch: { title: string; content: string; application: string; tag: string }
  ) => void;
  onDeleteEntry: (id: string) => void;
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
    "mood" | "gratitude" | "reflection" | "notebook"
  >("mood");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [application, setApplication] = useState("");
  const [tag, setTag] = useState("");

  const [filterType, setFilterType] = useState<"all" | JournalEntry["type"]>(
    "all"
  );
  const searchQuery = externalQuery;
  const [summaryWindow, setSummaryWindow] = useState<"week" | "month">("week");
  const [promptIndex, setPromptIndex] = useState(() =>
    Math.floor(Date.now() / (7 * 86_400_000)) % WEEKEND_REFLECTIONS.length
  );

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

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return progress.journalEntries.filter((e) => {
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
  }, [progress.journalEntries, filterType, tagFilter, searchQuery]);

  const handleSaveGratitude = () => {
    const clean = gratitudeText.trim();
    if (!clean) return;
    onAddEntry("Điều mình biết ơn hôm nay", clean, "", "Biết ơn");
    setGratitudeText("");
    setGratitudeSaved(true);
    window.setTimeout(() => setGratitudeSaved(false), 2600);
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
    <div className="space-y-5 pt-5 sm:pt-7 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="flex items-baseline gap-x-2.5 gap-y-1 min-w-0 flex-wrap">
          <h1 className="font-serif text-[23px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight">
            Sổ tay học Pháp
          </h1>
          <span className="font-mono text-xs tabular-nums text-[#868178] whitespace-nowrap">
            {progress.journalEntries.length} trang · {completedLessons.length}/{SUTTA_LESSONS.length} bài
          </span>
          <span className="text-[#d5cec2] dark:text-[#343934] shrink-0" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-mono tabular-nums text-[#5c5952] dark:text-[#b4b0a8] whitespace-nowrap">
            {todayLabel}
          </span>
          <span
            title={lunarMilestone.title}
            className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
              lunarMilestone.isToday
                ? "font-medium text-[#8b2635] dark:text-[#e07b87]"
                : "text-[#8a6a33] dark:text-[#c9a96e]"
            }`}
          >
            {lunarMilestone.label}
          </span>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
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
                onClick={() => setToolsOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] text-xs font-medium text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#2b2f2b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span>Công cụ</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {toolsOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#242724] shadow-lg py-1.5 z-30"
                >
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
                  <div className="my-1 border-t border-[#e4dfd6] dark:border-[#343934]" />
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
        <div className="space-y-5">
          {importNotice && (
            <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              {importNotice}
            </p>
          )}

          {/* Compact single-line Account & Cloud Sync Strip */}
          <section className="px-4 py-2.5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f7f5] dark:bg-[#1a221e] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0 text-xs">
              <Cloud className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
              {userEmail ? (
                <>
                  <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                    {syncStatus === "syncing"
                      ? "Đang đồng bộ..."
                      : syncStatus === "error"
                      ? "Tạm gián đoạn"
                      : "Đã đồng bộ"}
                  </span>
                  <span className="text-[#c5cfc8] dark:text-[#324039]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                    <strong>{userDisplayName || userEmail}</strong>
                    {userDisplayName && (
                      <span className="text-[#5c5952] dark:text-[#a8a49c] ml-1.5">
                        ({userEmail})
                      </span>
                    )}
                  </span>
                </>
              ) : (
                <span className="text-[#5c5952] dark:text-[#a8a49c]">
                  Lưu trên máy này · Đăng nhập Google để đồng bộ giữa các thiết bị
                </span>
              )}
              {syncError && (
                <span className="text-[#8b4531] dark:text-[#d88f7a]">
                  · {syncError}
                </span>
              )}
            </div>

            <div className="shrink-0">
              {userEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Đăng nhập</span>
                </button>
              )}
            </div>
          </section>

          {/* Unified Daily Check-in & Writing Studio */}
          <section className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] pb-3.5">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  Ghi chép hôm nay
                </h2>
                <div
                  role="tablist"
                  aria-label="Chọn hình thức ghi chép hôm nay"
                  className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] max-w-full overflow-x-auto no-scrollbar"
                >
                  {(
                    [
                      ["mood", "Cảm xúc"],
                      ["gratitude", "Biết ơn"],
                      ["reflection", "Điều học"],
                      ["notebook", "Sổ tay"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={composerTab === id}
                      onClick={() => setComposerTab(id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              <button
                type="button"
                onClick={() => setShowFreeWrite(true)}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1f4a3c]/35 dark:border-[#89bda8]/40 bg-[#f4f7f5] dark:bg-[#1a221e] text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Feather className="w-3.5 h-3.5" />
                <span>Viết tự do 5 phút</span>
              </button>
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
            ) : (
              <GeminiNotebookPanel
                journalEntries={progress.journalEntries}
                onSaveNote={(noteTitle, noteContent, noteTag) =>
                  onAddEntry(noteTitle, noteContent, "", noteTag)
                }
              />
            )}
          </section>

          {/* Gentle Weekly / Monthly Journey Summary + Weekend Reflection */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <section className="lg:col-span-7 p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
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
            </section>

            <section className="lg:col-span-5 p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f2efe9] dark:bg-[#1f2320] flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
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
                    setPromptIndex((i) => (i + 1) % WEEKEND_REFLECTIONS.length)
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
            </section>
          </div>

          {/* Meditation Bell Session History (compact non-guilt overview) */}
          {bellHistory.sessions.length > 0 && (
            <section className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f7f5]/80 dark:bg-[#1a221e] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                  <Bell className="w-3.5 h-3.5" />
                  <span>Lịch sử ngồi yên cùng chuông</span>
                </p>
                <span className="text-xs font-mono tabular-nums text-[#5c5952] dark:text-[#a8a49c]">
                  {bellHistory.sessions.length} phiên · {bellHistory.totalMinutes} phút tổng cộng
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {bellHistory.sessions.slice(0, 6).map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#1b1f1c] border border-[#dce6df] dark:border-[#2c3a32] text-xs text-[#1e1d1a] dark:text-[#ece8e1]"
                  >
                    <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      {s.title.match(/(\d+\s*phút)/)?.[1] || "Ngồi yên"}
                    </span>
                    <span aria-hidden="true" className="text-[#868178]">·</span>
                    <span className="text-[#5c5952] dark:text-[#a8a49c] tabular-nums">
                      {formatViTime(s.date)}
                    </span>
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Systematic summary of learned knowledge */}
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Hệ thống hóa kiến thức đã học ({completedLessons.length}/
              {SUTTA_LESSONS.length} bài)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
          </section>

          {/* Journal Timeline with Filter */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
              <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Trang sổ đã lưu ({filteredEntries.length})
              </h2>

              {searchQuery.trim() !== "" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f2efe9] dark:bg-[#232724] text-xs text-[#45423c] dark:text-[#d6d1c7] max-w-full">
                  <span className="truncate">
                    Đang lọc: <strong className="font-medium">“{searchQuery.trim()}”</strong>
                  </span>
                  {onClearExternalQuery && (
                    <button
                      type="button"
                      onClick={onClearExternalQuery}
                      aria-label="Xóa từ khóa lọc"
                      className="text-[#8b2635] dark:text-[#e07b87] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] max-w-full overflow-x-auto self-start">
                {(
                  [
                    ["all", "Tất cả"],
                    ["lesson", "Bài kinh"],
                    ["quote", "Trích dẫn"],
                    ["quick", "5 phút"],
                    ["reflection", "Tự ghi"],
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

              <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                {availableTags.length > 0 && (
                  <div className="relative">
                    <select
                      aria-label={filterType === "quote" ? "Lọc theo bộ sưu tập" : "Lọc theo chủ đề"}
                      value={tagFilter}
                      onChange={(e) => setTagFilter(e.target.value)}
                      className={`appearance-none h-9 pl-3 pr-8 rounded-lg border text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40 transition-colors max-w-[220px] ${
                        tagFilter !== "all"
                          ? "border-[#1f4a3c]/50 bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                          : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
                      }`}
                    >
                      <option value="all">
                        {filterType === "quote" ? "Tất cả bộ sưu tập" : "Tất cả chủ đề"}
                      </option>
                      {availableTags.map(([t, count]) => (
                        <option key={t} value={t}>
                          {t} ({count})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                )}

                {(filterType !== "all" || tagFilter !== "all" || searchQuery.trim() !== "") && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterType("all");
                      setTagFilter("all");
                      onClearExternalQuery?.();
                    }}
                    className="text-xs text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    Xóa lọc
                  </button>
                )}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c]">
                {searchQuery.trim()
                  ? "Không tìm thấy trang sổ nào khớp từ khóa này."
                  : "Chưa có dòng ghi chép nào ở mục này. Hoàn thành một bài kinh, tô sáng câu hay hoặc viết vài dòng bên trên để bắt đầu."}
              </div>
            ) : (
              <div
                className={`space-y-4 ${
                  filteredEntries.length > 5
                    ? "max-h-[760px] overflow-y-auto overscroll-contain scroll-thin pr-1"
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
                  const isEditing = editingId === entry.id;

                  return (
                    <article
                      key={entry.id}
                      className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-3"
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

                          {entry.type === "guide" ? (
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
                              {entry.type === "quote"
                                ? `“${entry.content}”`
                                : entry.content}
                            </p>
                          )}

                          {entry.application && (
                            <p className="text-sm text-[#1f4a3c] dark:text-[#89bda8] pt-2 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b]">
                              <strong className="font-medium">
                                {entry.type === "quote"
                                  ? "Ghi chú cá nhân: "
                                  : "Thực hành hôm nay: "}
                              </strong>
                              {entry.application}
                            </p>
                          )}

                          {linkedLesson && (
                            <button
                              type="button"
                              onClick={() => onOpenLesson(linkedLesson)}
                              className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                            >
                              Mở lại bài kinh {linkedLesson.refCode} →
                            </button>
                          )}
                        </>
                      )}
                    </article>
                  );
                })}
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
