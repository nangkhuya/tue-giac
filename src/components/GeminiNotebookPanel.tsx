import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  FileText,
  GitCompareArrows,
  ListChecks,
  NotebookPen,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { SUTTA_LESSONS } from "../data/suttas";
import { JournalEntry, LessonMarginNote, SuttaLesson } from "../types/dharma";
import {
  LocalNotebookAction,
  LocalNotebookSource,
  LocalRelevance,
  LocalSourceKind,
  runLocalNotebook,
} from "../utils/localNotebook";
import { RichText } from "./RichText";

interface CustomSource {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

interface NotebookMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  action?: LocalNotebookAction;
  citationsUsed?: string[];
  followUps?: string[];
  suggestedLessonIds?: string[];
  relevance?: LocalRelevance;
  relevanceNote?: string;
  sourceSnapshot?: {
    tag: string;
    title: string;
    ref?: string;
    kind: LocalSourceKind;
  }[];
  saved?: boolean;
}

interface GeminiNotebookPanelProps {
  journalEntries: JournalEntry[];
  lessonNotes?: Record<string, LessonMarginNote>;
  pinnedSourceId?: string | null;
  onClearPinnedSource?: () => void;
  onSaveNote: (title: string, content: string, tag?: string) => void;
}

const STORAGE_KEY_CUSTOM = "tue_giac_notebook_custom_sources_v1";
const STORAGE_KEY_MESSAGES = "tue_giac_notebook_messages_v1";
const STORAGE_KEY_SELECTED = "tue_giac_notebook_selected_ids_v1";
const MAX_SOURCES = 12;

const QUICK_ACTIONS: {
  id: Exclude<LocalNotebookAction, "ask">;
  label: string;
  shortLabel: string;
  promptLabel: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "summary",
    label: "Tóm tắt ý chính",
    shortLabel: "Tóm tắt",
    promptLabel: "Tóm tắt các ý chính từ nguồn đang chọn",
    icon: Sparkles,
  },
  {
    id: "guide",
    label: "Hướng dẫn học",
    shortLabel: "Hướng dẫn",
    promptLabel: "Tạo hướng dẫn học từ nguồn đang chọn",
    icon: BookOpen,
  },
  {
    id: "practice",
    label: "Gợi ý thực tập",
    shortLabel: "Thực tập",
    promptLabel: "Rút ra các gợi ý thực tập hằng ngày",
    icon: ListChecks,
  },
  {
    id: "connections",
    label: "Kết nối ý",
    shortLabel: "Kết nối",
    promptLabel: "Tìm điểm liên kết giữa các nguồn đang chọn",
    icon: GitCompareArrows,
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function GeminiNotebookPanel({
  journalEntries,
  lessonNotes = {},
  pinnedSourceId = null,
  onClearPinnedSource,
  onSaveNote,
}: GeminiNotebookPanelProps) {
  const [customSources, setCustomSources] = useState<CustomSource[]>(() =>
    loadJson<CustomSource[]>(STORAGE_KEY_CUSTOM, [])
  );
  const [messages, setMessages] = useState<NotebookMessage[]>(() =>
    loadJson<NotebookMessage[]>(STORAGE_KEY_MESSAGES, [])
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const saved = loadJson<string[] | null>(STORAGE_KEY_SELECTED, null);
    if (saved && Array.isArray(saved)) return saved.slice(0, MAX_SOURCES);
    const defaultJournalIds = journalEntries
      .slice(0, 3)
      .map((e) => `journal:${e.id}`);
    if (defaultJournalIds.length > 0) return defaultJournalIds;
    return SUTTA_LESSONS.slice(0, 1).map((l) => `lesson:${l.id}`);
  });

  const [sourceTab, setSourceTab] = useState<LocalSourceKind>(() =>
    journalEntries.length > 0 ? "journal" : "lesson"
  );
  const [sourceQuery, setSourceQuery] = useState("");
  const [mobileSourcesOpen, setMobileSourcesOpen] = useState(false);
  const [highlightedSourceTag, setHighlightedSourceTag] = useState<
    string | null
  >(null);

  // Add custom source form
  const [addingCustom, setAddingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customContent, setCustomContent] = useState("");

  // Q&A composer
  const [question, setQuestion] = useState("");
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_CUSTOM,
        JSON.stringify(customSources.slice(0, 20))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customSources]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_MESSAGES,
        JSON.stringify(messages.slice(-24))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_SELECTED,
        JSON.stringify(selectedIds.slice(0, MAX_SOURCES))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedIds]);

  useEffect(() => {
    if (!highlightedSourceTag) return;
    const t = window.setTimeout(() => setHighlightedSourceTag(null), 2200);
    return () => window.clearTimeout(t);
  }, [highlightedSourceTag]);

  useEffect(() => {
    if (!pinnedSourceId) return;
    setSelectedIds((prev) => {
      if (prev.includes(pinnedSourceId)) return prev;
      if (prev.length >= MAX_SOURCES) {
        return [...prev.slice(1), pinnedSourceId];
      }
      return [...prev, pinnedSourceId];
    });
    if (pinnedSourceId.startsWith("lesson:")) {
      setSourceTab("lesson");
    } else if (pinnedSourceId.startsWith("journal:")) {
      setSourceTab("journal");
    }
    setMobileSourcesOpen(true);
    onClearPinnedSource?.();
  }, [pinnedSourceId, onClearPinnedSource]);

  const activeSources = useMemo<LocalNotebookSource[]>(() => {
    const journalMap = new Map(journalEntries.map((e) => [e.id, e]));
    const lessonMap = new Map(SUTTA_LESSONS.map((l) => [l.id, l]));
    const customMap = new Map(customSources.map((c) => [c.id, c]));

    const result: LocalNotebookSource[] = [];
    for (const fullId of selectedIds) {
      if (result.length >= MAX_SOURCES) break;
      const tag = `S${result.length + 1}`;
      if (fullId.startsWith("journal:")) {
        const entry = journalMap.get(fullId.slice(8));
        if (entry && entry.content.trim()) {
          result.push({
            id: fullId,
            tag,
            kind: "journal",
            title: entry.title,
            ref: entry.refCode || entry.tag || "Ghi chép",
            journal: entry,
          });
        }
      } else if (fullId.startsWith("lesson:")) {
        const lesson = lessonMap.get(fullId.slice(7));
        if (lesson) {
          result.push({
            id: fullId,
            tag,
            kind: "lesson",
            title: lesson.title,
            ref: lesson.refCode,
            lesson,
            marginNote: lessonNotes[lesson.id],
          });
        }
      } else if (fullId.startsWith("custom:")) {
        const item = customMap.get(fullId.slice(7));
        if (item && item.content.trim()) {
          result.push({
            id: fullId,
            tag,
            kind: "custom",
            title: item.title,
            ref: "Tự thêm",
            customContent: item.content,
          });
        }
      }
    }
    return result;
  }, [selectedIds, journalEntries, customSources, lessonNotes]);

  const toggleSource = (fullId: string) => {
    setLimitNotice(null);
    setSelectedIds((prev) => {
      if (prev.includes(fullId)) return prev.filter((id) => id !== fullId);
      if (prev.length >= MAX_SOURCES) {
        setLimitNotice(`Tối đa ${MAX_SOURCES} nguồn mỗi lượt tổng hợp.`);
        return prev;
      }
      return [...prev, fullId];
    });
  };

  const addLessonSource = (lessonId: string) => {
    const fullId = `lesson:${lessonId}`;
    setLimitNotice(null);
    setSelectedIds((prev) => {
      if (prev.includes(fullId)) return prev;
      if (prev.length >= MAX_SOURCES) {
        setLimitNotice(`Tối đa ${MAX_SOURCES} nguồn mỗi lượt tổng hợp.`);
        return prev;
      }
      return [...prev, fullId];
    });
  };

  const handleAddCustomSource = () => {
    const cleanContent = customContent.trim();
    if (!cleanContent) return;
    const id = `c-${Date.now()}`;
    const newItem: CustomSource = {
      id,
      title: customTitle.trim().slice(0, 120) || "Đoạn văn bản thêm mới",
      content: cleanContent.slice(0, 4000),
      createdAt: new Date().toISOString(),
    };
    setCustomSources((prev) => [newItem, ...prev].slice(0, 20));
    setSelectedIds((prev) =>
      prev.length >= MAX_SOURCES ? prev : [...prev, `custom:${id}`]
    );
    setCustomTitle("");
    setCustomContent("");
    setAddingCustom(false);
    setSourceTab("custom");
  };

  const handleDeleteCustomSource = (id: string) => {
    setCustomSources((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => prev.filter((sid) => sid !== `custom:${id}`));
  };

  const filteredJournal = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return journalEntries
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          (e.tag || "").toLowerCase().includes(q) ||
          (e.refCode || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 25);
  }, [journalEntries, sourceQuery]);

  const filteredLessons = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return SUTTA_LESSONS.filter((l) => {
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.refCode.toLowerCase().includes(q) ||
        l.themeName.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q)
      );
    }).slice(0, 25);
  }, [sourceQuery]);

  const filteredCustom = useMemo(() => {
    const q = sourceQuery.trim().toLowerCase();
    return customSources.filter((c) => {
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q)
      );
    });
  }, [customSources, sourceQuery]);

  const lessonById = useMemo<Map<string, SuttaLesson>>(
    () => new Map(SUTTA_LESSONS.map((l) => [l.id, l])),
    []
  );

  const runLocalAction = (
    action: LocalNotebookAction,
    promptText: string
  ) => {
    if (activeSources.length === 0) return;

    const trimmed = promptText.trim();
    if (action === "ask" && !trimmed) return;

    const displayPrompt =
      action === "ask"
        ? trimmed
        : QUICK_ACTIONS.find((a) => a.id === action)?.promptLabel || trimmed;

    const snapshot = activeSources.map((s) => ({
      tag: s.tag,
      title: s.title,
      ref: s.ref,
      kind: s.kind,
    }));

    const result = runLocalNotebook({
      sources: activeSources,
      action,
      question: action === "ask" ? trimmed : undefined,
    });

    const userMsg: NotebookMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: displayPrompt,
      action,
    };

    const replyMsg: NotebookMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      content: result.answer,
      action,
      citationsUsed: result.citationsUsed,
      followUps: result.followUps,
      suggestedLessonIds: result.suggestedLessonIds,
      relevance: result.relevance,
      relevanceNote: result.relevanceNote,
      sourceSnapshot: snapshot,
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    if (action === "ask") setQuestion("");

    window.setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 50);
  };

  const handleSaveReply = (msg: NotebookMessage) => {
    const titlePrefix =
      msg.action && msg.action !== "ask"
        ? QUICK_ACTIONS.find((a) => a.id === msg.action)?.label ||
          "Tổng hợp Sổ tay"
        : "Tổng hợp từ Sổ tay";
    const sourceNames = msg.sourceSnapshot
      ?.slice(0, 3)
      .map((s) => s.title)
      .join(", ");
    const fullTitle = sourceNames
      ? `${titlePrefix} · ${sourceNames}`.slice(0, 140)
      : titlePrefix;

    onSaveNote(fullTitle, msg.content, "Sổ tay");
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, saved: true } : m))
    );
  };

  const handleCitationClick = (tag: string) => {
    setHighlightedSourceTag(tag);
    setMobileSourcesOpen(true);
  };

  const sourcesPanelContent = (
    <div className="space-y-3">
      {/* Active sources strip with [S1], [S2]... tags */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
            Nguồn đang chọn ({activeSources.length}/{MAX_SOURCES})
          </p>
          {activeSources.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedIds([]);
                setLimitNotice(null);
              }}
              className="text-[11px] text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] cursor-pointer"
            >
              Bỏ chọn hết
            </button>
          )}
        </div>

        {activeSources.length === 0 ? (
          <div className="space-y-1.5">
            <p className="text-xs text-[#868178] italic">
              Chọn bài kinh, ghi chép hoặc dán đoạn văn bên dưới để bắt đầu.
            </p>
            {journalEntries.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedIds(
                    journalEntries.slice(0, 3).map((e) => `journal:${e.id}`)
                  )
                }
                className="text-[11px] font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
              >
                + Chọn nhanh 3 ghi chép gần nhất
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 max-h-[104px] overflow-y-auto scroll-thin pr-0.5">
            {activeSources.map((src) => {
              const isHighlighted = highlightedSourceTag === src.tag;
              return (
                <span
                  key={src.id}
                  className={`inline-flex items-center gap-1 max-w-full px-2 py-1 rounded-md border text-[11px] transition-colors ${
                    isHighlighted
                      ? "border-[#8a6a33] bg-[#8a6a33]/15 text-[#1e1d1a] dark:text-[#ece8e1] ring-1 ring-[#8a6a33]"
                      : "border-[#d8d1c5] dark:border-[#323833] bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#d6d1c7]"
                  }`}
                >
                  <span className="font-mono font-medium text-[#1f4a3c] dark:text-[#89bda8] shrink-0">
                    [{src.tag}]
                  </span>
                  <span className="truncate max-w-[140px]">{src.title}</span>
                  <button
                    type="button"
                    onClick={() => toggleSource(src.id)}
                    aria-label={`Bỏ nguồn ${src.title}`}
                    className="text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {limitNotice && (
          <p className="text-[11px] text-[#8a6a33] dark:text-[#c9a96e]">
            {limitNotice}
          </p>
        )}
      </div>

      {/* Add custom text toggle / form */}
      {addingCustom ? (
        <div className="p-3 rounded-lg border border-[#d8d1c5] dark:border-[#323833] bg-white dark:bg-[#161816] space-y-2">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            maxLength={120}
            placeholder="Tên đoạn trích / ghi chú"
            aria-label="Tên nguồn tự thêm"
            className="w-full h-8 px-2.5 rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#1b1f1c] text-xs text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <textarea
            value={customContent}
            onChange={(e) => setCustomContent(e.target.value)}
            maxLength={4000}
            rows={3}
            placeholder="Dán đoạn kinh, ghi chú hoặc ý tưởng cần tổng hợp..."
            aria-label="Nội dung nguồn tự thêm"
            className="w-full p-2.5 rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#1b1f1c] text-xs text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingCustom(false)}
              className="px-2.5 py-1 text-[11px] text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleAddCustomSource}
              disabled={!customContent.trim()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-[11px] font-medium disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-3 h-3" />
              <span>Thêm nguồn</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddingCustom(true)}
          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-dashed border-[#c9c1b4] dark:border-[#39423c] text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/[0.05] dark:hover:bg-[#89bda8]/[0.08] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Dán văn bản làm nguồn</span>
        </button>
      )}

      {/* Source browser tabs & search */}
      <div className="space-y-2 pt-1 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b]">
        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#ece8e0] dark:bg-[#202622]">
          {(
            [
              ["journal", "Ghi chép", journalEntries.length],
              ["lesson", "Bài kinh", SUTTA_LESSONS.length],
              ["custom", "Tự dán", customSources.length],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSourceTab(id)}
              className={`flex-1 px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                sourceTab === id
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c]"
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#868178] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={sourceQuery}
            onChange={(e) => setSourceQuery(e.target.value)}
            placeholder="Tìm trong danh sách nguồn..."
            aria-label="Tìm nguồn tham khảo"
            className="w-full h-8 pl-8 pr-3 rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
          />
        </div>

        <div className="max-h-[210px] overflow-y-auto scroll-thin space-y-1 pr-0.5">
          {sourceTab === "journal" &&
            (filteredJournal.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#868178]">
                Chưa có ghi chép nào phù hợp.
              </p>
            ) : (
              filteredJournal.map((entry) => {
                const fullId = `journal:${entry.id}`;
                const checked = selectedIds.includes(fullId);
                return (
                  <button
                    key={fullId}
                    type="button"
                    onClick={() => toggleSource(fullId)}
                    className={`w-full text-left p-2 rounded-lg border text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                      checked
                        ? "border-[#1f4a3c]/45 dark:border-[#89bda8]/45 bg-[#f4f7f5] dark:bg-[#1a221e]"
                        : "border-transparent hover:bg-white dark:hover:bg-[#1f2420]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                        checked
                          ? "bg-[#1f4a3c] border-[#1f4a3c] dark:bg-[#2f6b57] dark:border-[#2f6b57] text-white"
                          : "border-[#c5bdb0] dark:border-[#3e4640]"
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                        {entry.title}
                      </span>
                      <span className="block text-[11px] text-[#5c5952] dark:text-[#9c9890] truncate">
                        {entry.tag || entry.refCode || "Tự ghi"} ·{" "}
                        {entry.content.slice(0, 60)}
                      </span>
                    </span>
                  </button>
                );
              })
            ))}

          {sourceTab === "lesson" &&
            (filteredLessons.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#868178]">
                Không tìm thấy bài kinh nào.
              </p>
            ) : (
              filteredLessons.map((lesson) => {
                const fullId = `lesson:${lesson.id}`;
                const checked = selectedIds.includes(fullId);
                const mn = lessonNotes[lesson.id];
                const mnCount =
                  (mn?.highlights?.length || 0) +
                  Object.values(mn?.notes || {}).filter((v) => v?.trim()).length;
                return (
                  <button
                    key={fullId}
                    type="button"
                    onClick={() => toggleSource(fullId)}
                    className={`w-full text-left p-2 rounded-lg border text-xs transition-colors flex items-start gap-2 cursor-pointer ${
                      checked
                        ? "border-[#1f4a3c]/45 dark:border-[#89bda8]/45 bg-[#f4f7f5] dark:bg-[#1a221e]"
                        : "border-transparent hover:bg-white dark:hover:bg-[#1f2420]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                        checked
                          ? "bg-[#1f4a3c] border-[#1f4a3c] dark:bg-[#2f6b57] dark:border-[#2f6b57] text-white"
                          : "border-[#c5bdb0] dark:border-[#3e4640]"
                      }`}
                    >
                      {checked && <Check className="w-2.5 h-2.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                        {lesson.title}
                      </span>
                      <span className="block text-[11px] text-[#5c5952] dark:text-[#9c9890] truncate">
                        {lesson.refCode} · {lesson.themeName}
                        {mnCount > 0 ? ` · ${mnCount} ghi chú lề` : ""}
                      </span>
                    </span>
                  </button>
                );
              })
            ))}

          {sourceTab === "custom" &&
            (filteredCustom.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#868178]">
                Chưa có văn bản tự dán nào. Nhấn nút “Dán văn bản làm nguồn” ở
                trên.
              </p>
            ) : (
              filteredCustom.map((item) => {
                const fullId = `custom:${item.id}`;
                const checked = selectedIds.includes(fullId);
                return (
                  <div
                    key={fullId}
                    className={`p-2 rounded-lg border text-xs transition-colors flex items-start gap-2 ${
                      checked
                        ? "border-[#1f4a3c]/45 dark:border-[#89bda8]/45 bg-[#f4f7f5] dark:bg-[#1a221e]"
                        : "border-transparent hover:bg-white dark:hover:bg-[#1f2420]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSource(fullId)}
                      className="flex-1 min-w-0 text-left flex items-start gap-2 cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                          checked
                            ? "bg-[#1f4a3c] border-[#1f4a3c] dark:bg-[#2f6b57] dark:border-[#2f6b57] text-white"
                            : "border-[#c5bdb0] dark:border-[#3e4640]"
                        }`}
                      >
                        {checked && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {item.title}
                        </span>
                        <span className="block text-[11px] text-[#5c5952] dark:text-[#9c9890] truncate">
                          {item.content.slice(0, 70)}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomSource(item.id)}
                      aria-label={`Xóa nguồn ${item.title}`}
                      className="text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] shrink-0 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 lg:gap-4 items-start">
      {/* Left pane: Sources */}
      <aside
        className={`lg:col-span-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] ${
          mobileSourcesOpen ? "p-3.5" : "px-3 py-2 lg:p-3.5"
        }`}
      >
        <div className="lg:hidden flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSourcesOpen((v) => !v)}
            className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer py-0.5"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <FileText className="w-3.5 h-3.5 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
              <span className="shrink-0">
                Nguồn ({activeSources.length})
              </span>
              {!mobileSourcesOpen && activeSources.length > 0 && (
                <span className="truncate text-[11px] font-normal text-[#6a665f] dark:text-[#9c9890]">
                  · {activeSources[0].title}
                  {activeSources.length > 1
                    ? ` +${activeSources.length - 1}`
                    : ""}
                </span>
              )}
            </span>
            {mobileSourcesOpen ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0 text-[#868178]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#868178]" />
            )}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="shrink-0 pl-2 border-l border-[#e4dfd6] dark:border-[#2a2f2b] text-[11px] text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] whitespace-nowrap cursor-pointer"
            >
              Xóa
            </button>
          )}
        </div>
        <div
          className={`${mobileSourcesOpen ? "block mt-3" : "hidden"} lg:block`}
        >
          {sourcesPanelContent}
        </div>
      </aside>

      {/* Right pane: Local Source-Grounded Studio & Q&A */}
      <div className="lg:col-span-8 flex flex-col gap-2.5 lg:gap-3 min-w-0">
        {/* Quick synthesis bar — single compact row on mobile, inline toolbar on desktop */}
        <div className="flex items-center justify-between gap-2">
          <div className="w-full sm:w-auto grid grid-cols-4 sm:inline-flex items-stretch sm:items-center rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] divide-x divide-[#e4dfd6]/80 dark:divide-[#2a2f2b]/80 overflow-hidden">
            {QUICK_ACTIONS.map(({ id, label, shortLabel, promptLabel, icon: Icon }) => (
              <button
                key={id}
                type="button"
                disabled={activeSources.length === 0}
                onClick={() => runLocalAction(id, label)}
                title={promptLabel}
                aria-label={promptLabel}
                className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 px-1 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap min-w-0"
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span className="sm:hidden leading-tight truncate max-w-full">
                  {shortLabel}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="hidden lg:inline-flex text-[11px] text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] whitespace-nowrap cursor-pointer shrink-0"
            >
              Xóa hội thoại
            </button>
          )}
        </div>

        {/* Thread area */}
        <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] p-3.5 sm:p-4 min-h-[240px] max-h-[420px] overflow-y-auto scroll-thin space-y-4">
          {messages.length === 0 ? (
            <div className="py-8 px-2 text-center space-y-2.5">
              <div className="w-9 h-9 mx-auto rounded-full bg-[#1f4a3c]/10 dark:bg-[#89bda8]/15 flex items-center justify-center">
                <NotebookPen className="w-4 h-4 text-[#1f4a3c] dark:text-[#89bda8]" />
              </div>
              <p className="font-serif text-base font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
                Sổ tay tổng hợp nội bộ
              </p>
              <p className="text-xs text-[#5c5952] dark:text-[#9c9890] max-w-md mx-auto leading-relaxed">
                Hoạt động hoàn toàn ngay trên máy — không cần khóa API. Chọn bài
                kinh, ghi chép hoặc dán văn bản ở bên trái rồi tra cứu, tóm tắt
                và kết nối ý kèm mã trích dẫn{" "}
                <span className="font-mono text-[#1f4a3c] dark:text-[#89bda8]">
                  [S1]
                </span>
                .
              </p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isLatestAssistant =
                msg.role === "assistant" && idx === messages.length - 1;
              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[88%] rounded-xl px-3.5 py-2 bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs leading-relaxed">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              const suggestedLessons = (msg.suggestedLessonIds || [])
                .map((id) => lessonById.get(id))
                .filter((l): l is SuttaLesson => Boolean(l));

              return (
                <div
                  key={msg.id}
                  className={`rounded-xl border bg-white dark:bg-[#1b1f1c] p-3.5 space-y-3 ${
                    msg.relevance === "none"
                      ? "border-[#9c4c38]/35 dark:border-[#d88f7a]/35"
                      : msg.relevance === "partial"
                      ? "border-[#8a6a33]/35 dark:border-[#c9a96e]/35"
                      : "border-[#e4dfd6] dark:border-[#2a2f2b]"
                  }`}
                >
                  {msg.action === "ask" &&
                    (msg.relevance === "partial" || msg.relevance === "none") && (
                    <div
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                        msg.relevance === "partial"
                          ? "text-[#8a6a33] dark:text-[#c9a96e]"
                          : "text-[#9c4c38] dark:text-[#e39b86]"
                      }`}
                    >
                      {msg.relevance === "partial" ? (
                        <CircleHelp className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {msg.relevanceNote ||
                          (msg.relevance === "partial"
                            ? "Khớp một phần trong nguồn đang chọn"
                            : "Không có trong nguồn đang chọn")}
                      </span>
                    </div>
                  )}

                  <RichText
                    content={msg.content}
                    className="text-xs sm:text-[13.5px] text-[#1e1d1a] dark:text-[#e4e0d8]"
                  />

                  {/* One-click add suggested related lessons from app library */}
                  {suggestedLessons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {suggestedLessons.map((lesson) => {
                        const alreadyAdded = selectedIds.includes(
                          `lesson:${lesson.id}`
                        );
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() => addLessonSource(lesson.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                              alreadyAdded
                                ? "border-[#1f4a3c]/25 bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                                : "border-[#8a6a33]/40 bg-[#faf8f4] dark:bg-[#202622] text-[#8a6a33] dark:text-[#c9a96e] hover:bg-[#8a6a33]/10 cursor-pointer"
                            }`}
                          >
                            {alreadyAdded ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Plus className="w-3 h-3" />
                            )}
                            <span>
                              {alreadyAdded ? "Đã thêm" : "Thêm nguồn"}:{" "}
                              {lesson.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Citations + Save action row */}
                  <div className="pt-2.5 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {msg.citationsUsed && msg.citationsUsed.length > 0 ? (
                        msg.citationsUsed.map((tag) => {
                          const srcMeta = msg.sourceSnapshot?.find(
                            (s) => s.tag === tag
                          );
                          return (
                            <button
                              key={tag}
                              type="button"
                              title={
                                srcMeta
                                  ? `${srcMeta.title}${srcMeta.ref ? ` (${srcMeta.ref})` : ""}`
                                  : tag
                              }
                              onClick={() => handleCitationClick(tag)}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#1f4a3c]/30 dark:border-[#89bda8]/35 bg-[#f4f7f5] dark:bg-[#1a221e] text-[11px] font-mono text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/10 cursor-pointer max-w-[190px]"
                            >
                              <span className="shrink-0">[{tag}]</span>
                              {srcMeta && (
                                <span className="font-sans truncate">
                                  {srcMeta.title}
                                </span>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <span className="text-[11px] text-[#868178]">
                          Tra cứu nội bộ ·{" "}
                          {msg.sourceSnapshot?.length || 0} nguồn đã chọn
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={msg.saved}
                      onClick={() => handleSaveReply(msg)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        msg.saved
                          ? "text-[#1f4a3c] dark:text-[#89bda8] bg-[#f4f7f5] dark:bg-[#1a221e] cursor-default"
                          : "border border-[#e4dfd6] dark:border-[#343934] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#242925]"
                      }`}
                    >
                      {msg.saved ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Đã lưu</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3 h-3 text-[#8a6a33] dark:text-[#c9a96e]" />
                          <span>Lưu vào Sổ tay</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Follow-up suggestions */}
                  {isLatestAssistant &&
                    msg.followUps &&
                    msg.followUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.followUps.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            onClick={() => runLocalAction("ask", fq)}
                            className="text-left px-2.5 py-1 rounded-md bg-[#f2efe9] dark:bg-[#222723] hover:bg-[#e7e2d9] dark:hover:bg-[#2b312c] text-[11px] text-[#1e1d1a] dark:text-[#d6d1c7] transition-colors cursor-pointer"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Question composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLocalAction("ask", question);
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={500}
            placeholder={
              activeSources.length > 0
                ? "Tìm hoặc hỏi theo từ khóa trong các nguồn đã chọn..."
                : "Chọn ít nhất 1 nguồn bên trái để bắt đầu tra cứu..."
            }
            aria-label="Tra cứu nội bộ trong Sổ tay"
            className="flex-1 min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <button
            type="submit"
            disabled={!question.trim() || activeSources.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Tra cứu</span>
          </button>
        </form>
      </div>
    </div>
  );
}
