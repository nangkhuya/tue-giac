import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Menu,
  X,
} from "lucide-react";
import { FOCUS_PATHS } from "../data/focusPaths";
import { STUDY_LEVELS, SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import {
  ActiveTab,
  StudyLevel,
  SuttaLesson,
  ThemeId,
  UserProgress,
} from "../types/dharma";

interface HomeViewProps {
  progress: UserProgress;
  userEmail: string | null;
  syncStatus: "local" | "syncing" | "synced" | "error";
  onSignIn: () => void;
  onSelectLevel: (level: StudyLevel) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onSaveQuickPractice: (lesson: SuttaLesson) => void;
  onOpenSearch: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenTheme: (themeId: ThemeId) => void;
  externalQuery?: string;
  onClearExternalQuery?: () => void;
}

type ListFilter = StudyLevel | "all" | "done" | string; // string supports focus path id prefixed "fp:"

export function HomeView({
  progress,
  onSelectLevel,
  onOpenLesson,
  onSaveQuickPractice,
  onNavigate,
  onOpenTheme,
  externalQuery = "",
  onClearExternalQuery,
}: HomeViewProps) {
  const [openGroupId, setOpenGroupId] = useState<ListFilter | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quickDoneIds, setQuickDoneIds] = useState<string[]>([]);
  const [shelfTab, setShelfTab] = useState<"paths" | "themes">("paths");
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const groupAreaRef = useRef<HTMLDivElement | null>(null);
  const localQuery = externalQuery;

  const resumeLesson =
    progress.lastReading &&
    progress.lastReading.scrollPct >= 10 &&
    progress.lastReading.scrollPct < 96
      ? SUTTA_LESSONS.find((l) => l.id === progress.lastReading?.lessonId) || null
      : null;

  const dayIndex = Math.floor(Date.now() / 86_400_000) % SUTTA_LESSONS.length;
  const dailyLesson = SUTTA_LESSONS[dayIndex];

  const isSearching = localQuery.trim() !== "";

  const groups = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const matchQuery = (l: SuttaLesson) => {
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.refCode.toLowerCase().includes(q) ||
        l.themeName.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.excerptVi.toLowerCase().includes(q)
      );
    };

    const defs: { id: ListFilter; label: string; lessons: SuttaLesson[] }[] = [
      {
        id: "beginner",
        label: "Sơ tâm",
        lessons: SUTTA_LESSONS.filter(
          (l) => l.level === "beginner" && matchQuery(l)
        ),
      },
      {
        id: "intermediate",
        label: "Tiến tu",
        lessons: SUTTA_LESSONS.filter(
          (l) => l.level === "intermediate" && matchQuery(l)
        ),
      },
      {
        id: "advanced",
        label: "Quán chiếu",
        lessons: SUTTA_LESSONS.filter(
          (l) => l.level === "advanced" && matchQuery(l)
        ),
      },
      {
        id: "all",
        label: "Tất cả",
        lessons: SUTTA_LESSONS.filter(matchQuery),
      },
      {
        id: "done",
        label: "Đã học",
        lessons: SUTTA_LESSONS.filter(
          (l) => progress.completedSuttaIds.includes(l.id) && matchQuery(l)
        ),
      },
    ];

    return defs;
  }, [localQuery, progress.completedSuttaIds]);

  const activeGroupId: ListFilter | null = isSearching
    ? openGroupId ?? "all"
    : openGroupId;

  const activeGroup = activeGroupId
    ? groups.find((g) => g.id === activeGroupId) || null
    : null;

  const visibleLessons = activeGroup ? activeGroup.lessons : [];

  const defaultSelectedId = useMemo(() => {
    if (resumeLesson) return resumeLesson.id;
    const firstUnread = SUTTA_LESSONS.find(
      (l) => !progress.completedSuttaIds.includes(l.id)
    );
    return (firstUnread || dailyLesson).id;
  }, [resumeLesson, progress.completedSuttaIds, dailyLesson]);

  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  const selectedLesson =
    SUTTA_LESSONS.find((l) => l.id === selectedId) || dailyLesson || null;

  const selectedLevelMeta = selectedLesson
    ? STUDY_LEVELS.find((lvl) => lvl.id === selectedLesson.level)
    : null;

  const toggleGroup = (id: ListFilter) => {
    const willOpen = openGroupId !== id;
    setOpenGroupId(willOpen ? id : null);
    if (
      willOpen &&
      (id === "beginner" || id === "intermediate" || id === "advanced")
    ) {
      onSelectLevel(id);
    }
  };

  const handleCopyExcerpt = async (lesson: SuttaLesson) => {
    const text = `“${lesson.excerptVi}”\n— ${lesson.title} (${lesson.refCode})`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored quietly
    }
    setCopiedId(lesson.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === lesson.id ? null : cur));
    }, 1800);
  };

  const handleQuickPractice = (lesson: SuttaLesson) => {
    if (quickDoneIds.includes(lesson.id)) return;
    onSaveQuickPractice(lesson);
    setQuickDoneIds((prev) => [...prev, lesson.id]);
  };

  // Clipboard-style ArrowUp / ArrowDown / Enter keyboard navigation inside list
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isTyping && (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter")) {
        return;
      }
      if (visibleLessons.length === 0) {
        if (e.key === "Enter" && !isTyping && selectedLesson) {
          if (document.activeElement?.tagName !== "BUTTON") {
            e.preventDefault();
            onOpenLesson(selectedLesson);
          }
        }
        return;
      }

      const idx = visibleLessons.findIndex((l) => l.id === selectedId);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const nextIdx = idx < visibleLessons.length - 1 ? idx + 1 : 0;
        const nextLesson = visibleLessons[nextIdx];
        setSelectedId(nextLesson.id);
        listContainerRef.current
          ?.querySelector(`[data-lesson-row="${nextLesson.id}"]`)
          ?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = idx > 0 ? idx - 1 : visibleLessons.length - 1;
        const prevLesson = visibleLessons[prevIdx];
        setSelectedId(prevLesson.id);
        listContainerRef.current
          ?.querySelector(`[data-lesson-row="${prevLesson.id}"]`)
          ?.scrollIntoView({ block: "nearest" });
      } else if (e.key === "Escape" && activeGroup) {
        e.preventDefault();
        setOpenGroupId(null);
      } else if (e.key === "Enter" && !isTyping && selectedLesson) {
        if (document.activeElement?.tagName !== "BUTTON") {
          e.preventDefault();
          onOpenLesson(selectedLesson);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visibleLessons, selectedId, selectedLesson, onOpenLesson, activeGroup]);

  useEffect(() => {
    if (!activeGroup) return;
    const onDown = (e: MouseEvent) => {
      if (
        groupAreaRef.current &&
        !groupAreaRef.current.contains(e.target as Node)
      ) {
        setOpenGroupId(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [activeGroup]);

  const featuredThemes = SUTTA_THEMES.slice(0, 4);
  const [isMobileHome, setIsMobileHome] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 1023px)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobileHome(e.matches);
    setIsMobileHome(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const [mobileGroupMenuOpen, setMobileGroupMenuOpen] = useState(false);

  useEffect(() => {
    if ((!activeGroup && !mobileGroupMenuOpen) || !isMobileHome) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeGroup, mobileGroupMenuOpen, isMobileHome]);

  return (
    <div className="flex flex-col md:h-[calc(100vh-2.75rem)] md:overflow-hidden pb-10 md:pb-0">
      {/* Main Clipboard Split View: Left searchable queue · Right live serene preview */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Compact scrollable item list */}
        <section
          aria-label="Danh sách bài học"
          className="lg:col-span-5 xl:col-span-4 flex flex-col min-h-0 lg:border-r border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816]"
        >
          {/* Horizontal single-row dropdown tabs with floating scrollable popover */}
          <div
            ref={groupAreaRef}
            className="relative shrink-0 p-3 space-y-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b]"
          >
            {isSearching && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#f2efe9] dark:bg-[#232724] text-xs text-[#45423c] dark:text-[#d6d1c7]">
                <span className="truncate">
                  Đang lọc: <strong className="font-medium">“{localQuery.trim()}”</strong>
                </span>
                {onClearExternalQuery && (
                  <button
                    type="button"
                    onClick={onClearExternalQuery}
                    aria-label="Xóa bộ lọc trang"
                    className="inline-flex items-center gap-1 text-[#8b2635] dark:text-[#e07b87] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Bỏ lọc</span>
                  </button>
                )}
              </div>
            )}

            {/* Mobile compact bar + rounded menu button (no horizontal clipping) */}
            <div className="flex lg:hidden items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileGroupMenuOpen(true)}
                className="min-w-0 flex items-center gap-2 text-left cursor-pointer"
              >
                <span className="text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                  {activeGroup
                    ? activeGroup.label
                    : selectedLevelMeta
                    ? `Đang xem: ${selectedLevelMeta.title}`
                    : "Nhóm bài học"}
                </span>
                <span className="font-mono text-[11px] text-[#868178] tabular-nums shrink-0">
                  {activeGroup
                    ? `(${activeGroup.lessons.length})`
                    : `(${SUTTA_LESSONS.length} bài)`}
                </span>
              </button>

              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={mobileGroupMenuOpen || Boolean(activeGroup)}
                onClick={() => setMobileGroupMenuOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#e4dfd6] dark:border-[#323833] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] active:bg-[#f2efe9] dark:active:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                <span>Nhóm bài</span>
              </button>
            </div>

            {/* Desktop horizontal single-row dropdown tabs */}
            <div
              role="tablist"
              aria-label="Nhóm bài học"
              className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5"
            >
              {groups.map((group) => {
                const isOpen = activeGroupId === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isOpen}
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] ${
                      isOpen
                        ? "bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] font-medium"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f0ece4] dark:hover:bg-[#232724]"
                    }`}
                  >
                    <span>{group.label}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isOpen ? "text-[#faf8f4]/80" : "text-[#868178]"
                      }`}
                    >
                      {group.lessons.length}
                    </span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : "opacity-65"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {activeGroup && !isMobileHome && (
              <div className="absolute left-0 right-0 top-full z-30 border-b border-x border-[#d8d1c5] dark:border-[#323833] bg-[#faf8f4] dark:bg-[#171917] shadow-xl rounded-b-xl overflow-hidden">
                <div
                  ref={listContainerRef}
                  className="divide-y divide-[#ede8df] dark:divide-[#232724] max-h-[min(320px,52vh)] overflow-y-auto overscroll-contain scroll-thin"
                >
                {activeGroup.lessons.length === 0 ? (
                  <div className="p-6 text-center space-y-2 text-xs text-[#6a665f] dark:text-[#9c9890]">
                    <p>
                      {isSearching
                        ? "Chưa có bài học nào khớp từ khóa này."
                        : "Chưa có bài học nào trong mục này."}
                    </p>
                    {isSearching && onClearExternalQuery && (
                      <button
                        type="button"
                        onClick={onClearExternalQuery}
                        className="font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
                      >
                        Xóa từ khóa tìm kiếm
                      </button>
                    )}
                  </div>
                ) : (
                  activeGroup.lessons.map((lesson, idx) => {
                    const isSelected = selectedLesson?.id === lesson.id;
                    const done = progress.completedSuttaIds.includes(lesson.id);
                    const isDaily = lesson.id === dailyLesson.id;

                    return (
                      <div
                        key={`${activeGroup.id}-${lesson.id}`}
                        data-lesson-row={lesson.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSelectedId(lesson.id);
                          setOpenGroupId(null);
                        }}
                        onDoubleClick={() => onOpenLesson(lesson)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            if (isSelected) onOpenLesson(lesson);
                            else {
                              setSelectedId(lesson.id);
                              setOpenGroupId(null);
                            }
                          }
                        }}
                        className={`group px-3.5 py-2.5 flex items-start justify-between gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1f4a3c] ${
                          isSelected
                            ? "bg-[#ede9e0] dark:bg-[#232824]"
                            : "hover:bg-[#f4f1ea]/80 dark:hover:bg-[#1c201d]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            className={`mt-1 w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] font-mono tabular-nums ${
                              done
                                ? "bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4]"
                                : "text-[#868178]"
                            }`}
                            title={done ? "Đã đọc" : `Bài ${idx + 1}`}
                          >
                            {done ? (
                              <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                            ) : (
                              idx + 1
                            )}
                          </span>

                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p
                              className={`text-[13.5px] leading-snug truncate ${
                                isSelected
                                  ? "font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
                                  : "font-medium text-[#2b2926] dark:text-[#dcd7ce]"
                              }`}
                            >
                              {lesson.title}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#6a665f] dark:text-[#9c9890] truncate">
                              <span className="font-mono shrink-0">
                                {lesson.refCode}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{lesson.themeName}</span>
                              {isDaily && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                                    Hôm nay
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 pt-0.5">
                          <button
                            type="button"
                            title="Sao chép trích dẫn"
                            aria-label={`Sao chép trích dẫn ${lesson.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleCopyExcerpt(lesson);
                            }}
                            className={`p-1 rounded transition-opacity cursor-pointer ${
                              copiedId === lesson.id
                                ? "opacity-100 text-[#1f4a3c] dark:text-[#89bda8]"
                                : "opacity-0 group-hover:opacity-100 focus:opacity-100 text-[#6a665f] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                            }`}
                          >
                            {copiedId === lesson.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <span className="text-[11px] font-mono tabular-nums text-[#868178]">
                            {lesson.durationMinutes}p
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

                <div className="px-3.5 py-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f7f4ee] dark:bg-[#1c1f1c] flex items-center justify-between text-[11px] text-[#868178]">
                  <span>
                    {activeGroup.label} · {activeGroup.lessons.length} bài
                  </span>
                  <span className="hidden lg:inline font-mono">↑↓ chọn · Esc đóng</span>
                </div>
              </div>
            )}

            {mobileGroupMenuOpen &&
              isMobileHome &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px]"
                  onClick={() => setMobileGroupMenuOpen(false)}
                >
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Chọn nhóm bài học"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-h-[75vh] flex flex-col rounded-t-2xl border-t border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#191c1a] shadow-2xl pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
                  >
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-2.5 mb-1 w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] shrink-0"
                    />
                    <div className="px-4 py-2.5 border-b border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-2 shrink-0">
                      <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        Chọn nhóm bài học
                      </p>
                      <button
                        type="button"
                        onClick={() => setMobileGroupMenuOpen(false)}
                        aria-label="Đóng menu nhóm bài"
                        className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2.5 space-y-1 overflow-y-auto overscroll-contain">
                      {groups.map((group) => {
                        const isSelectedGroup = activeGroupId === group.id;
                        return (
                          <button
                            key={`menu-${group.id}`}
                            type="button"
                            onClick={() => {
                              setOpenGroupId(group.id);
                              setMobileGroupMenuOpen(false);
                              if (
                                group.id === "beginner" ||
                                group.id === "intermediate" ||
                                group.id === "advanced"
                              ) {
                                onSelectLevel(group.id);
                              }
                            }}
                            className={`w-full px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              isSelectedGroup
                                ? "bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                                : "text-[#1e1d1a] dark:text-[#ece8e1] active:bg-[#f2efe9] dark:active:bg-[#232724]"
                            }`}
                          >
                            <span className="text-sm font-medium">{group.label}</span>
                            <span className="inline-flex items-center gap-2 shrink-0">
                              <span className="font-mono text-xs tabular-nums text-[#6a665f] dark:text-[#9c9890]">
                                {group.lessons.length} bài
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#868178]" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>,
                document.body
              )}

            {activeGroup &&
              !mobileGroupMenuOpen &&
              isMobileHome &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className="fixed inset-0 z-[65] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px]"
                  onClick={() => setOpenGroupId(null)}
                >
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Danh sách bài ${activeGroup.label}`}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-h-[78vh] flex flex-col rounded-t-2xl border-t border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#191c1a] shadow-2xl pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
                  >
                    <div
                      aria-hidden="true"
                      className="mx-auto mt-2.5 mb-1 w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] shrink-0"
                    />
                    <div className="px-4 py-2.5 border-b border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenGroupId(null);
                            setMobileGroupMenuOpen(true);
                          }}
                          aria-label="Quay lại chọn nhóm"
                          className="p-1.5 -ml-1 rounded-lg text-[#5c5952] dark:text-[#a8a49c] active:bg-[#f2efe9] dark:active:bg-[#232724] cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div className="min-w-0">
                          <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                            {activeGroup.label}
                          </p>
                          <p className="text-[11px] text-[#6a665f] dark:text-[#9c9890] tabular-nums">
                            {activeGroup.lessons.length} bài học
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenGroupId(null)}
                        aria-label="Đóng danh sách"
                        className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#ede8df] dark:divide-[#232724]">
                      {activeGroup.lessons.length === 0 ? (
                        <p className="p-8 text-center text-sm text-[#6a665f] dark:text-[#9c9890]">
                          {isSearching
                            ? "Chưa có bài học nào khớp từ khóa này."
                            : "Chưa có bài học nào trong mục này."}
                        </p>
                      ) : (
                        activeGroup.lessons.map((lesson, idx) => {
                          const isSelected = selectedLesson?.id === lesson.id;
                          const done = progress.completedSuttaIds.includes(lesson.id);
                          const isDaily = lesson.id === dailyLesson.id;
                          return (
                            <button
                              key={`sheet-${activeGroup.id}-${lesson.id}`}
                              type="button"
                              onClick={() => {
                                setSelectedId(lesson.id);
                                setOpenGroupId(null);
                              }}
                              className={`w-full px-4 py-3 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-[#ede9e0] dark:bg-[#232824]"
                                  : "active:bg-[#f4f1ea] dark:active:bg-[#1c201d]"
                              }`}
                            >
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                <span
                                  className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-mono tabular-nums ${
                                    done
                                      ? "bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4]"
                                      : "bg-[#f0ece4] dark:bg-[#232724] text-[#6a665f] dark:text-[#9c9890]"
                                  }`}
                                >
                                  {done ? (
                                    <Check className="w-3 h-3" strokeWidth={2.5} />
                                  ) : (
                                    idx + 1
                                  )}
                                </span>
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <p className="text-sm font-medium leading-snug text-[#1e1d1a] dark:text-[#ece8e1] line-clamp-1">
                                    {lesson.title}
                                  </p>
                                  <p className="text-[11.5px] text-[#6a665f] dark:text-[#9c9890] truncate">
                                    <span className="font-mono">{lesson.refCode}</span>
                                    {" · "}
                                    {lesson.themeName}
                                    {isDaily && (
                                      <span className="text-[#8a6a33] dark:text-[#c9a96e]">
                                        {" · Hôm nay"}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>
                              <span className="text-[11px] font-mono tabular-nums text-[#868178] shrink-0 pt-0.5">
                                {lesson.durationMinutes}p
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>,
                document.body
              )}
          </div>

          {resumeLesson && progress.lastReading && (
            <button
              type="button"
              onClick={() => onOpenLesson(resumeLesson)}
              className="w-full shrink-0 px-3.5 py-2.5 flex items-center justify-between gap-2.5 border-b border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f7f5] dark:bg-[#1e2622] hover:bg-[#e8f0eb] dark:hover:bg-[#24302a] text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1f4a3c]"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                <span className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] shrink-0">
                  Đọc tiếp
                </span>
                <span className="text-xs text-[#2b2926] dark:text-[#dbd6ce] truncate">
                  {resumeLesson.title}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#5c5952] dark:text-[#a8a49c] shrink-0">
                <span>{progress.lastReading.scrollPct}%</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
              </span>
            </button>
          )}

          <div className="hidden lg:flex shrink-0 px-3.5 py-2.5 border-b border-[#e4dfd6]/70 dark:border-[#2a2f2b] items-center justify-between text-[11px] text-[#868178]">
            <span>Bấm một mục phía trên để mở danh sách</span>
            <span className="font-mono">Enter đọc bài</span>
          </div>
        </section>

        {/* RIGHT PANE: Spacious Clipboard Preview Canvas */}
        <section
          aria-label="Xem trước nội dung bài học"
          className="lg:col-span-7 xl:col-span-8 flex flex-col min-h-0 bg-white dark:bg-[#191c1a] border-t lg:border-t-0 border-[#e4dfd6] dark:border-[#2a2f2b]"
        >
          {selectedLesson ? (
            <>
              <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-10 py-5 sm:py-8">
                <div className="max-w-[68ch] space-y-5 sm:space-y-6">
                  {/* Quiet metadata header */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6a665f] dark:text-[#9c9890]">
                      <span className="font-mono font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                        {selectedLesson.refCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedLesson.themeName}</span>
                      {selectedLevelMeta && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{selectedLevelMeta.title}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {selectedLesson.durationMinutes} phút
                      </span>
                    </div>

                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight text-[#1e1d1a] dark:text-[#ece8e1]">
                      {selectedLesson.title}
                    </h2>
                    {selectedLesson.paliTitle && (
                      <p className="font-serif italic text-sm text-[#6a665f] dark:text-[#9c9890]">
                        {selectedLesson.paliTitle}
                      </p>
                    )}
                  </div>

                  {/* Clean quote / excerpt block */}
                  <div className="p-4 sm:p-5 rounded-xl bg-[#faf8f4] dark:bg-[#141715] border border-[#eae5dc] dark:border-[#262b27] space-y-2.5">
                    <blockquote className="font-serif italic text-[17px] leading-[1.78] text-[#1e1d1a] dark:text-[#f0ece4]">
                      “{selectedLesson.excerptVi}”
                    </blockquote>
                    {selectedLesson.excerptPali && (
                      <p className="font-serif italic text-xs text-[#6a665f] dark:text-[#9c9890] leading-relaxed">
                        {selectedLesson.excerptPali}
                      </p>
                    )}
                  </div>

                  {/* Core takeaway */}
                  <div className="space-y-3 text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
                    <p>{selectedLesson.summary}</p>
                    {selectedLesson.keyTakeaways[0] && (
                      <div className="pt-2 border-t border-[#ede8df] dark:border-[#262b27] space-y-1">
                        <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                          Một ý nhớ nhanh
                        </p>
                        <p className="text-sm text-[#2b2926] dark:text-[#dbd6ce]">
                          {selectedLesson.keyTakeaways[0]}
                        </p>
                      </div>
                    )}
                    <div className="pt-2 border-t border-[#ede8df] dark:border-[#262b27] space-y-1">
                      <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                        Thực tập 5 phút · {selectedLesson.dailyPractice.duration}
                      </p>
                      <p className="text-sm text-[#2b2926] dark:text-[#dbd6ce]">
                        {selectedLesson.dailyPractice.title}
                      </p>
                    </div>
                  </div>

                  {/* Quiet editorial shelf: switch between quick paths & themes with zero box clutter */}
                  <div className="pt-3 border-t border-[#ede8df] dark:border-[#262b27] space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        role="tablist"
                        aria-label="Khám phá nhanh"
                        className="inline-flex items-center gap-4 text-[11.5px]"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={shelfTab === "paths"}
                          onClick={() => setShelfTab("paths")}
                          className={`pb-0.5 border-b-[1.5px] transition-colors whitespace-nowrap cursor-pointer ${
                            shelfTab === "paths"
                              ? "border-[#1f4a3c] dark:border-[#89bda8] text-[#1e1d1a] dark:text-[#ece8e1] font-medium"
                              : "border-transparent text-[#6a665f] dark:text-[#9c9890] hover:text-[#1e1d1a] dark:hover:text-[#d6d1c7]"
                          }`}
                        >
                          Lộ trình nhanh
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={shelfTab === "themes"}
                          onClick={() => setShelfTab("themes")}
                          className={`pb-0.5 border-b-[1.5px] transition-colors whitespace-nowrap cursor-pointer ${
                            shelfTab === "themes"
                              ? "border-[#1f4a3c] dark:border-[#89bda8] text-[#1e1d1a] dark:text-[#ece8e1] font-medium"
                              : "border-transparent text-[#6a665f] dark:text-[#9c9890] hover:text-[#1e1d1a] dark:hover:text-[#d6d1c7]"
                          }`}
                        >
                          Chủ đề
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate("library")}
                        className="text-[11.5px] font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                      >
                        Xem tất cả →
                      </button>
                    </div>

                    <div className="flex items-center gap-x-2.5 gap-y-1 overflow-x-auto no-scrollbar sm:flex-wrap text-xs">
                      {shelfTab === "paths"
                        ? FOCUS_PATHS.map((fp, idx) => {
                            const firstLesson =
                              fp.lessonIds
                                .map((id) => SUTTA_LESSONS.find((l) => l.id === id))
                                .find(
                                  (l): l is SuttaLesson =>
                                    Boolean(l) &&
                                    !progress.completedSuttaIds.includes(l!.id)
                                ) ||
                              SUTTA_LESSONS.find((l) => l.id === fp.lessonIds[0]);
                            const active = Boolean(
                              selectedLesson &&
                                fp.lessonIds.includes(selectedLesson.id)
                            );
                            return (
                              <span
                                key={fp.id}
                                className="inline-flex items-center gap-2.5 shrink-0"
                              >
                                {idx > 0 && (
                                  <span
                                    aria-hidden="true"
                                    className="text-[#cfc8bc] dark:text-[#3b423d] select-none"
                                  >
                                    ·
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (firstLesson) setSelectedId(firstLesson.id);
                                  }}
                                  className={`whitespace-nowrap cursor-pointer transition-colors underline-offset-4 ${
                                    active
                                      ? "font-medium text-[#1f4a3c] dark:text-[#89bda8] underline"
                                      : "text-[#4a4741] dark:text-[#b4b0a8] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:underline"
                                  }`}
                                >
                                  {fp.title}
                                </button>
                              </span>
                            );
                          })
                        : featuredThemes.map((t, idx) => (
                            <span
                              key={t.id}
                              className="inline-flex items-center gap-2.5 shrink-0"
                            >
                              {idx > 0 && (
                                <span
                                  aria-hidden="true"
                                  className="text-[#cfc8bc] dark:text-[#3b423d] select-none"
                                >
                                  ·
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => onOpenTheme(t.id)}
                                className="whitespace-nowrap text-[#4a4741] dark:text-[#b4b0a8] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:underline underline-offset-4 transition-colors cursor-pointer"
                              >
                                {t.name}
                              </button>
                            </span>
                          ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Clipboard-style action bar at bottom of preview pane */}
              <div className="shrink-0 px-3 sm:px-8 lg:px-10 py-2.5 sm:py-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4]/90 dark:bg-[#161816]/90 flex items-center justify-between gap-1.5 sm:gap-3">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-none min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(selectedLesson)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 h-9 px-3 sm:px-4 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-w-0"
                  >
                    <span className="truncate">
                      {progress.completedSuttaIds.includes(selectedLesson.id) ? (
                        <>
                          <span className="sm:hidden">Đọc lại bài</span>
                          <span className="hidden sm:inline">Đọc lại bài đầy đủ</span>
                        </>
                      ) : (
                        <>
                          <span className="sm:hidden">Đọc bài</span>
                          <span className="hidden sm:inline">Đọc bài đầy đủ</span>
                        </>
                      )}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyExcerpt(selectedLesson)}
                    aria-label={
                      copiedId === selectedLesson.id
                        ? "Đã sao chép"
                        : "Sao chép trích dẫn"
                    }
                    title={
                      copiedId === selectedLesson.id
                        ? "Đã sao chép"
                        : "Sao chép trích dẫn"
                    }
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:px-3 rounded-lg border border-[#ded8ce] dark:border-[#303631] bg-white dark:bg-[#1c1f1c] text-xs font-medium text-[#2b2926] dark:text-[#d6d1c7] hover:border-[#1f4a3c] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedId === selectedLesson.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                        <span className="hidden sm:inline">Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Sao chép trích dẫn</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1 sm:gap-3 text-xs shrink-0">
                  <button
                    type="button"
                    disabled={quickDoneIds.includes(selectedLesson.id)}
                    onClick={() => handleQuickPractice(selectedLesson)}
                    className={`inline-flex items-center gap-1 h-9 px-2 sm:px-0 rounded-lg sm:rounded-none border border-[#ded8ce]/80 dark:border-[#303631]/80 sm:border-0 bg-white/70 dark:bg-[#1c1f1c]/70 sm:bg-transparent font-medium whitespace-nowrap transition-colors ${
                      quickDoneIds.includes(selectedLesson.id)
                        ? "text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                        : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] cursor-pointer"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {quickDoneIds.includes(selectedLesson.id) ? (
                        <>
                          <span className="sm:hidden">Đã lưu</span>
                          <span className="hidden sm:inline">Đã lưu thực tập</span>
                        </>
                      ) : (
                        <>
                          <span className="sm:hidden">5 phút</span>
                          <span className="hidden sm:inline">Xong 5 phút</span>
                        </>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate("guide")}
                    className="inline-flex items-center h-9 px-2 sm:px-0 rounded-lg sm:rounded-none text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] font-medium whitespace-nowrap cursor-pointer"
                  >
                    Hỏi 1:1
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-10 text-sm text-[#6a665f] dark:text-[#9c9890]">
              Chọn một bài học bên trái để xem nhanh nội dung.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
