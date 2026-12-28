import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookmarkPlus,
  BookOpen,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  LayoutGrid,
  List,
  Lock,
  SlidersHorizontal,
  Unlock,
  X,
} from "lucide-react";
import { getConfidenceTone, getLessonAcademicMeta } from "../data/academicSources";
import { MICRO_PRACTICES } from "../data/microPractices";
import { SearchableSelect } from "./SearchableSelect";
import { FAMILY_STORIES } from "../data/stories";
import { STUDY_LEVELS, SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import {
  FamilyStory,
  StudyLevel,
  SuttaLesson,
  ThemeId,
  TraditionFilter,
} from "../types/dharma";
import { FlipboardSuttaDeck } from "./FlipboardSuttaDeck";
import { SafeImage } from "./SafeImage";

function getLessonTradition(lesson: SuttaLesson): Exclude<TraditionFilter, "all"> {
  if (lesson.id === "truc-lam-cu-tran" || lesson.id === "vn-heritage-overview") {
    return "vietnam";
  }
  if (lesson.id === "platform-sutra-mind") {
    return "zen";
  }
  if (
    lesson.id === "heart-sutra" ||
    lesson.id === "diamond-sutra-32" ||
    lesson.id === "lotus-expedient"
  ) {
    return "mahayana";
  }
  return "nikaya";
}

const TRADITION_OPTIONS: { id: TraditionFilter; label: string }[] = [
  { id: "all", label: "Mọi truyền thống" },
  { id: "nikaya", label: "Nikāya / Pāli" },
  { id: "mahayana", label: "Đại thừa" },
  { id: "zen", label: "Thiền tông" },
  { id: "vietnam", label: "Phật giáo Việt Nam" },
];

const LEVEL_SHORT_LABELS: Record<StudyLevel, string> = {
  beginner: "Sơ tâm",
  intermediate: "Tiến tu",
  advanced: "Quán chiếu",
};

type CanonFilter =
  | "all"
  | "dn"
  | "mn"
  | "sn"
  | "an"
  | "kn"
  | "agama"
  | "taisho"
  | "vietnam";

function lessonHasAgamaParallel(lesson: SuttaLesson): boolean {
  if (
    /A-hàm|Āgama|Tạp A-hàm|Trung A-hàm|Tăng Nhất A-hàm|Trường A-hàm/i.test(
      lesson.traditionNote
    )
  ) {
    return true;
  }
  const meta = getLessonAcademicMeta(lesson);
  return Boolean(
    meta.originalSources?.some((s) =>
      /MĀ|SĀ|EĀ|DĀ|A-hàm|T\.26|T\.99|T\.125/i.test(`${s.edition} ${s.ref}`)
    )
  );
}

function matchesCanonFilter(lesson: SuttaLesson, canon: CanonFilter): boolean {
  if (canon === "all") return true;
  const code = lesson.refCode.trim();
  switch (canon) {
    case "dn":
      return /^DN\b/i.test(code);
    case "mn":
      return /^MN\b/i.test(code);
    case "sn":
      return /^SN\b/i.test(code);
    case "an":
      return /^AN\b/i.test(code);
    case "kn":
      return /^(Dhp|Snp)\b/i.test(code);
    case "agama":
      return lessonHasAgamaParallel(lesson);
    case "taisho":
      return /^T\./i.test(code);
    case "vietnam":
      return (
        lesson.id === "truc-lam-cu-tran" ||
        lesson.id === "vn-heritage-overview"
      );
  }
}

interface LibraryViewProps {
  completedIds: string[];
  favoritePodcastIds?: string[];
  initialTheme: ThemeId | "all";
  onOpenLesson: (lesson: SuttaLesson) => void;
  onToggleFavoritePodcast?: (lessonId: string) => void;
  onSaveFamilyNote?: (title: string, content: string, prompt: string) => void;
  externalQuery?: string;
  onClearExternalQuery?: () => void;
}

function HorizontalCardSlider({
  itemCount,
  resetKey,
  label,
  children,
}: {
  itemCount: number;
  resetKey: string;
  label: string;
  children: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = () => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanPrev(scrollLeft > 8);
    setCanNext(scrollLeft + clientWidth < scrollWidth - 8);
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (firstCard) {
      const gapPx = parseFloat(window.getComputedStyle(el).columnGap) || 16;
      const step = firstCard.offsetWidth + gapPx;
      const idx = Math.min(
        Math.max(0, Math.round(scrollLeft / step)),
        Math.max(0, itemCount - 1)
      );
      setActiveIndex(idx);
    }
  };

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior: "auto" });
    const raf = window.requestAnimationFrame(updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [resetKey, itemCount]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const gapPx = parseFloat(window.getComputedStyle(el).columnGap) || 16;
    const delta = firstCard ? firstCard.offsetWidth + gapPx : el.clientWidth * 0.85;
    el.scrollBy({ left: dir * delta, behavior: "smooth" });
  };

  return (
    <div className="space-y-2.5">
      {itemCount > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[#6a665f] dark:text-[#9c9890] tabular-nums">
            <span className="font-mono">
              {activeIndex + 1}/{itemCount}
            </span>
          </p>
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label={`Trượt về trước trong ${label}`}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] disabled:opacity-35 disabled:hover:border-[#e4dfd6] disabled:hover:text-[#1e1d1a] disabled:cursor-default transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label={`Trượt tiếp theo trong ${label}`}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] disabled:opacity-35 disabled:hover:border-[#e4dfd6] disabled:hover:text-[#1e1d1a] disabled:cursor-default transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div
        ref={trackRef}
        onScroll={updateScrollState}
        role="region"
        aria-label={label}
        className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 scroll-thin items-stretch -mx-1 px-1"
      >
        {children}
      </div>
    </div>
  );
}

export function LibraryView({
  completedIds,
  favoritePodcastIds = [],
  initialTheme,
  onOpenLesson,
  onToggleFavoritePodcast,
  onSaveFamilyNote,
  externalQuery = "",
  onClearExternalQuery,
}: LibraryViewProps) {
  const [section, setSection] = useState<"suttas" | "stories" | "practices">(
    "suttas"
  );
  const [suttaViewMode, setSuttaViewMode] = useState<
    "grid" | "list" | "flipboard"
  >("grid");
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const viewMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileViewMenuRef = useRef<HTMLDivElement | null>(null);
  const query = externalQuery;
  const [levelFilter, setLevelFilter] = useState<StudyLevel | "all">("all");
  const [themeFilter, setThemeFilter] = useState<ThemeId | "all">(initialTheme);
  const [traditionFilter, setTraditionFilter] = useState<TraditionFilter>("all");
  const [canonFilter, setCanonFilter] = useState<CanonFilter>("all");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [activeStory, setActiveStory] = useState<FamilyStory | null>(null);

  // Family discussion reflection state
  const [familyNote, setFamilyNote] = useState("");
  const [familySaved, setFamilySaved] = useState(false);

  // iPad child-safe reading lock (press-and-hold 1s to unlock)
  const [safeLock, setSafeLock] = useState(false);
  const [unlockProgress, setUnlockProgress] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const startHoldUnlock = () => {
    setUnlockProgress(true);
    holdTimerRef.current = window.setTimeout(() => {
      setSafeLock(false);
      setUnlockProgress(false);
      holdTimerRef.current = null;
    }, 1050);
  };

  const cancelHoldUnlock = () => {
    setUnlockProgress(false);
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!viewMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = viewMenuRef.current?.contains(target);
      const inMobile = mobileViewMenuRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setViewMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [viewMenuOpen]);

  const [mobileFilterSheetOpen, setMobileFilterSheetOpen] = useState(false);

  useEffect(() => {
    if (!mobileFilterSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileFilterSheetOpen]);

  const activeFilterCount =
    (levelFilter !== "all" ? 1 : 0) +
    (traditionFilter !== "all" ? 1 : 0) +
    (canonFilter !== "all" ? 1 : 0) +
    (themeFilter !== "all" ? 1 : 0) +
    (onlyFavorites ? 1 : 0);

  const hasActiveFilterOrQuery = activeFilterCount > 0 || query.trim() !== "";

  const renderViewMenuDropdown = () => (
    <div
      role="menu"
      aria-label="Kiểu hiển thị thư viện"
      className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-2rem)] rounded-xl border border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#1b1f1c] shadow-lg p-1.5 z-40 space-y-0.5"
    >
      {(
        [
          {
            id: "grid" as const,
            label: "Dạng thẻ",
            Icon: LayoutGrid,
          },
          {
            id: "list" as const,
            label: "Danh sách gọn",
            Icon: List,
          },
          {
            id: "flipboard" as const,
            label: "Tạp chí lật (Flipboard)",
            Icon: BookOpenText,
          },
        ] as const
      ).map(({ id, label, Icon }) => {
        const active = suttaViewMode === id;
        return (
          <button
            key={id}
            type="button"
            role="menuitemradio"
            aria-checked={active}
            onClick={() => {
              setSuttaViewMode(id);
              setViewMenuOpen(false);
            }}
            className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-xs font-medium transition-colors cursor-pointer text-left ${
              active
                ? "bg-white dark:bg-[#232724] text-[#8b2635] dark:text-[#e07b87] shadow-sm"
                : "text-[#45423c] dark:text-[#c7c2b8] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
            }`}
          >
            <span className="flex items-center gap-2 min-w-0">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            {active && <Check className="w-3.5 h-3.5 shrink-0" />}
          </button>
        );
      })}
    </div>
  );

  const handleCloseStory = () => {
    setFamilyNote("");
    setFamilySaved(false);
    setSafeLock(false);
    cancelHoldUnlock();
    setActiveStory(null);
  };

  const canonCounts = useMemo(() => {
    const keys: CanonFilter[] = [
      "dn",
      "mn",
      "sn",
      "an",
      "kn",
      "agama",
      "taisho",
      "vietnam",
    ];
    const counts = {} as Record<CanonFilter, number>;
    counts.all = SUTTA_LESSONS.length;
    for (const k of keys) {
      counts[k] = SUTTA_LESSONS.filter((l) => matchesCanonFilter(l, k)).length;
    }
    return counts;
  }, []);

  useEffect(() => {
    if (onlyFavorites && favoritePodcastIds.length === 0) {
      setOnlyFavorites(false);
    }
  }, [onlyFavorites, favoritePodcastIds.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUTTA_LESSONS.filter((lesson) => {
      if (onlyFavorites && !favoritePodcastIds.includes(lesson.id)) return false;
      if (levelFilter !== "all" && lesson.level !== levelFilter) return false;
      if (themeFilter !== "all" && lesson.themeId !== themeFilter) return false;
      if (traditionFilter !== "all" && getLessonTradition(lesson) !== traditionFilter) {
        return false;
      }
      if (!matchesCanonFilter(lesson, canonFilter)) return false;
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.paliTitle.toLowerCase().includes(q) ||
        lesson.refCode.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q) ||
        lesson.themeName.toLowerCase().includes(q) ||
        lesson.collection.toLowerCase().includes(q)
      );
    });
  }, [query, levelFilter, themeFilter, traditionFilter, canonFilter, onlyFavorites, favoritePodcastIds]);

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAMILY_STORIES;
    return FAMILY_STORIES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.themeName.toLowerCase().includes(q) ||
        s.lesson.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredPractices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MICRO_PRACTICES;
    return MICRO_PRACTICES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.whenLabel.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q) ||
        p.gentleCue.toLowerCase().includes(q) ||
        p.steps.some((st) => st.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <div className="space-y-5 pb-24 sm:pb-20 pt-5 sm:pt-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="font-serif text-[20px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight truncate">
                {section === "suttas"
                  ? "Thư viện kinh điển"
                  : section === "stories"
                  ? "Chuyện kể (8+)"
                  : "Thực tập 3 phút"}
              </h1>
              {section === "suttas" && (
                <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#868178] shrink-0">
                  {filtered.length}/{SUTTA_LESSONS.length}
                </span>
              )}
            </div>

            {section === "suttas" && (
              <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={mobileFilterSheetOpen}
                  onClick={() => setMobileFilterSheetOpen(true)}
                  className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeFilterCount > 0
                      ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                      : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Lọc</span>
                  {activeFilterCount > 0 && (
                    <span className="font-mono text-[11px] tabular-nums opacity-90">
                      ({activeFilterCount})
                    </span>
                  )}
                </button>

                <div ref={mobileViewMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setViewMenuOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={viewMenuOpen}
                    title={
                      suttaViewMode === "grid"
                        ? "Kiểu xem: Dạng thẻ"
                        : suttaViewMode === "list"
                        ? "Kiểu xem: Danh sách gọn"
                        : "Kiểu xem: Tạp chí lật (Flipboard)"
                    }
                    aria-label="Chọn kiểu hiển thị bài kinh"
                    className={`h-8 w-8 inline-flex items-center justify-center rounded-lg border bg-white dark:bg-[#1b1f1c] transition-colors cursor-pointer ${
                      viewMenuOpen
                        ? "border-[#8b2635] dark:border-[#e07b87] text-[#8b2635] dark:text-[#e07b87]"
                        : "border-[#e4dfd6] dark:border-[#343934] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/50 hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                    }`}
                  >
                    {suttaViewMode === "grid" ? (
                      <LayoutGrid className="w-4 h-4" />
                    ) : suttaViewMode === "list" ? (
                      <List className="w-4 h-4" />
                    ) : (
                      <BookOpenText className="w-4 h-4" />
                    )}
                  </button>

                  {viewMenuOpen && renderViewMenuDropdown()}
                </div>
              </div>
            )}
          </div>
          {section === "stories" && (
            <p className="mt-1 text-xs sm:text-[13px] text-[#5c5952] dark:text-[#a8a49c] max-w-[66ch]">
              Chuyện kể nhẹ nhàng cho gia đình, phân biệt rõ với lời kinh gốc.
            </p>
          )}
          {section === "practices" && (
            <p className="mt-1 text-xs sm:text-[13px] text-[#5c5952] dark:text-[#a8a49c] max-w-[66ch]">
              Khoảng nghỉ ngắn khi đi bộ, ăn cơm, uống nước hay lắng nghe người thân.
            </p>
          )}
        </div>

        <div className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start sm:self-auto shrink-0 overflow-x-auto max-w-full no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setSection("suttas");
              setActiveStory(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === "suttas"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Kinh điển ({SUTTA_LESSONS.length})
          </button>
          <button
            type="button"
            onClick={() => setSection("stories")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === "stories"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Chuyện kể ({FAMILY_STORIES.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSection("practices");
              setActiveStory(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              section === "practices"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Thực tập 3p
          </button>
        </div>
      </div>

      {/* Story detail reader with ink illustration & family discussion */}
      {activeStory ? (
        <article className="max-w-[760px] mx-auto overflow-hidden rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c]">
          {activeStory.imageUrl && (
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#f2efe9] dark:bg-[#232724]">
              <SafeImage
                src={activeStory.imageUrl}
                alt={`Minh họa thủy mặc câu chuyện ${activeStory.title}`}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-4 sm:p-10 space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {safeLock ? (
                <button
                  type="button"
                  onPointerDown={startHoldUnlock}
                  onPointerUp={cancelHoldUnlock}
                  onPointerLeave={cancelHoldUnlock}
                  onPointerCancel={cancelHoldUnlock}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium select-none cursor-pointer transition-colors ${
                    unlockProgress
                      ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4]"
                      : "border-[#8a6a33]/50 bg-[#f8f3e3] dark:bg-[#272318] text-[#8a6a33] dark:text-[#c9a96e]"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>
                    {unlockProgress
                      ? "Đang mở khóa..."
                      : "Giữ 1 giây để mở khóa"}
                  </span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCloseStory}
                    className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
                  >
                    ← Quay lại danh sách chuyện kể
                  </button>
                  <button
                    type="button"
                    onClick={() => setSafeLock(true)}
                    title="Khóa nút quay lại để tránh bấm nhầm trên iPad khi đọc cùng trẻ"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#e4dfd6] dark:border-[#2a2f2b] text-[11px] font-medium text-[#5c5952] dark:text-[#a8a49c] hover:border-[#8a6a33] hover:text-[#8a6a33] cursor-pointer"
                  >
                    <Unlock className="w-3 h-3" />
                    <span>Khóa đọc iPad</span>
                  </button>
                </div>
              )}
            </div>

            <header className="space-y-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
              <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e] font-medium no-justify">
                {activeStory.themeName} · {activeStory.ageHint} ·{" "}
                {activeStory.readMinutes} phút đọc
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                {activeStory.title}
              </h2>
            </header>

            <div className="space-y-3 font-serif text-[16.5px] sm:text-[17px] leading-[1.82] text-[#2b2926] dark:text-[#dbd6ce]">
              {activeStory.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-[#f4f7f5] dark:bg-[#1a221e] space-y-3">
              <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                Một ý nhỏ mang theo
              </p>
              <p className="text-sm sm:text-[15px] text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                {activeStory.lesson}
              </p>

              <div className="pt-3 border-t border-[#1f4a3c]/15 space-y-3">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  Câu hỏi trò chuyện cả nhà (8+)
                </p>
                <p className="text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1]">
                  “{activeStory.familyPrompt}”
                </p>

                {onSaveFamilyNote && (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={2}
                      value={familyNote}
                      onChange={(e) => {
                        setFamilyNote(e.target.value);
                        if (familySaved) setFamilySaved(false);
                      }}
                      placeholder="Ghi lại điều cả nhà vừa chia sẻ cùng nhau (không bắt buộc)..."
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ded8] dark:border-[#2a332d] bg-white dark:bg-[#161816] text-xs sm:text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                    />
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        disabled={!familyNote.trim()}
                        onClick={() => {
                          onSaveFamilyNote(
                            `Đọc cùng nhà: ${activeStory.title}`,
                            familyNote.trim(),
                            activeStory.familyPrompt
                          );
                          setFamilyNote("");
                          setFamilySaved(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium disabled:opacity-45 cursor-pointer"
                      >
                        {familySaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã lưu vào Sổ tay</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Lưu chia sẻ gia đình</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
              <span>{activeStory.sourceNote}</span>
              {activeStory.relatedSuttaId && (
                <button
                  type="button"
                  onClick={() => {
                    const found = SUTTA_LESSONS.find(
                      (s) => s.id === activeStory.relatedSuttaId
                    );
                    if (found) onOpenLesson(found);
                  }}
                  className="inline-flex items-center gap-1 font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Đọc bài kinh liên quan →</span>
                </button>
              )}
            </div>
          </div>
        </article>
      ) : (
        <>
          {/* Controls (search lives in sidebar / ⌘K modal) */}
          <div className="space-y-3">
            {section !== "suttas" && query.trim() !== "" && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#f2efe9] dark:bg-[#232724] text-xs text-[#45423c] dark:text-[#d6d1c7]">
                <span className="truncate">
                  Đang lọc trong {section === "stories" ? "Chuyện kể" : "Thực tập 3 phút"}:{" "}
                  <strong className="font-medium">“{query.trim()}”</strong>
                </span>
                {onClearExternalQuery && (
                  <button
                    type="button"
                    onClick={onClearExternalQuery}
                    className="inline-flex items-center gap-1 text-[#8b2635] dark:text-[#e07b87] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Bỏ lọc</span>
                  </button>
                )}
              </div>
            )}

            {section === "suttas" && (
              <div
                className={`space-y-2.5 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5 ${
                  hasActiveFilterOrQuery ? "block" : "hidden sm:block"
                }`}
              >
                <div className="hidden sm:flex sm:flex-row sm:items-start gap-2">
                  {/* Desktop / tablet filter grid */}
                  <div className="grid flex-1 min-w-0 sm:grid-cols-2 md:grid-cols-4 gap-2 items-start">
                    <SearchableSelect
                      ariaLabel="Lọc theo bậc học"
                      value={levelFilter}
                      onChange={(val) => setLevelFilter(val as StudyLevel | "all")}
                      clearValue="all"
                      placeholder="Tất cả bậc học"
                      activeTone={levelFilter !== "all" ? "forest" : "neutral"}
                      options={[
                        { value: "all", label: "Tất cả bậc học" },
                        ...STUDY_LEVELS.map((lvl) => ({
                          value: lvl.id,
                          label: `Bậc: ${lvl.title}`,
                        })),
                      ]}
                    />

                    <SearchableSelect
                      ariaLabel="Lọc theo dòng văn bản"
                      value={traditionFilter}
                      onChange={(val) => setTraditionFilter(val as TraditionFilter)}
                      clearValue="all"
                      placeholder="Tất cả dòng văn bản"
                      activeTone={traditionFilter !== "all" ? "gold" : "neutral"}
                      options={TRADITION_OPTIONS.map((tr) => ({
                        value: tr.id,
                        label: tr.label,
                      }))}
                    />

                    <SearchableSelect
                      ariaLabel="Lọc theo kinh điển"
                      value={canonFilter}
                      onChange={(val) => setCanonFilter(val as CanonFilter)}
                      clearValue="all"
                      placeholder={`Kinh điển (${canonCounts.all})`}
                      activeTone={canonFilter !== "all" ? "gold" : "neutral"}
                      options={[
                        { value: "all", label: `Kinh điển (${canonCounts.all})` },
                        {
                          value: "dn",
                          label: `Trường Bộ · DN (${canonCounts.dn})`,
                          group: "Tam tạng Pāli (Nikāya)",
                        },
                        {
                          value: "mn",
                          label: `Trung Bộ · MN (${canonCounts.mn})`,
                          group: "Tam tạng Pāli (Nikāya)",
                        },
                        {
                          value: "sn",
                          label: `Tương Ưng Bộ · SN (${canonCounts.sn})`,
                          group: "Tam tạng Pāli (Nikāya)",
                        },
                        {
                          value: "an",
                          label: `Tăng Chi Bộ · AN (${canonCounts.an})`,
                          group: "Tam tạng Pāli (Nikāya)",
                        },
                        {
                          value: "kn",
                          label: `Tiểu Bộ · Dhp / Snp (${canonCounts.kn})`,
                          group: "Tam tạng Pāli (Nikāya)",
                        },
                        {
                          value: "agama",
                          label: `Đối chiếu A-hàm · Āgama (${canonCounts.agama})`,
                          group: "A-hàm & Hán tạng",
                        },
                        {
                          value: "taisho",
                          label: `Hán tạng · Taishō (${canonCounts.taisho})`,
                          group: "A-hàm & Hán tạng",
                        },
                        {
                          value: "vietnam",
                          label: `Di sản & Sử liệu VN (${canonCounts.vietnam})`,
                          group: "Việt Nam",
                        },
                      ]}
                    />

                    <SearchableSelect
                      ariaLabel="Lọc theo chủ đề"
                      value={themeFilter}
                      onChange={(val) => setThemeFilter(val as ThemeId | "all")}
                      clearValue="all"
                      align="right"
                      placeholder="Tất cả chủ đề"
                      activeTone={themeFilter !== "all" ? "forest" : "neutral"}
                      options={[
                        { value: "all", label: "Tất cả chủ đề" },
                        ...SUTTA_THEMES.map((theme) => ({
                          value: theme.id,
                          label: theme.name,
                        })),
                      ]}
                    />
                  </div>

                  {/* Desktop / tablet favorites + view mode */}
                  <div className="hidden sm:flex items-center justify-end gap-2 shrink-0">
                    {favoritePodcastIds.length > 0 && (
                      <button
                        type="button"
                        aria-pressed={onlyFavorites}
                        onClick={() => setOnlyFavorites((prev) => !prev)}
                        title={
                          onlyFavorites
                            ? "Đang lọc bài yêu thích — bấm để xem tất cả"
                            : "Lọc các bài đã đánh dấu yêu thích"
                        }
                        aria-label={
                          onlyFavorites
                            ? `Đang lọc ${favoritePodcastIds.length} bài yêu thích, bấm để bỏ lọc`
                            : `Xem ${favoritePodcastIds.length} bài yêu thích`
                        }
                        className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          onlyFavorites
                            ? "border-[#9c4c38]/70 bg-[#9c4c38]/12 dark:border-[#d88f7a]/70 dark:bg-[#d88f7a]/15 text-[#9c4c38] dark:text-[#e39b86]"
                            : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#9c4c38] dark:text-[#d88f7a] hover:border-[#9c4c38]/50"
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill="currentColor" />
                        <span className="tabular-nums">{favoritePodcastIds.length}</span>
                      </button>
                    )}

                    <div ref={viewMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setViewMenuOpen((o) => !o)}
                        aria-haspopup="menu"
                        aria-expanded={viewMenuOpen}
                        title={
                          suttaViewMode === "grid"
                            ? "Kiểu xem: Dạng thẻ"
                            : suttaViewMode === "list"
                            ? "Kiểu xem: Danh sách gọn"
                            : "Kiểu xem: Tạp chí lật (Flipboard)"
                        }
                        aria-label="Chọn kiểu hiển thị bài kinh"
                        className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border bg-white dark:bg-[#1b1f1c] transition-colors cursor-pointer ${
                          viewMenuOpen
                            ? "border-[#8b2635] dark:border-[#e07b87] text-[#8b2635] dark:text-[#e07b87]"
                            : "border-[#e4dfd6] dark:border-[#343934] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/50 hover:text-[#1f4a3c] dark:hover:text-[#89bda8]"
                        }`}
                      >
                        {suttaViewMode === "grid" ? (
                          <LayoutGrid className="w-4 h-4" />
                        ) : suttaViewMode === "list" ? (
                          <List className="w-4 h-4" />
                        ) : (
                          <BookOpenText className="w-4 h-4" />
                        )}
                      </button>

                      {viewMenuOpen && renderViewMenuDropdown()}
                    </div>
                  </div>
                </div>

                {hasActiveFilterOrQuery && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                      <span className="text-[#6a665f] dark:text-[#9c9890] tabular-nums">
                        Đang hiện {filtered.length} / {SUTTA_LESSONS.length} bài
                      </span>
                      {onlyFavorites && (
                        <span className="sm:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#9c4c38]/12 dark:bg-[#d88f7a]/15 text-[#9c4c38] dark:text-[#e39b86]">
                          <Heart className="w-3 h-3" fill="currentColor" />
                          <span>Yêu thích</span>
                        </span>
                      )}
                      {query.trim() !== "" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#f2efe9] dark:bg-[#232724] text-[#45423c] dark:text-[#d6d1c7] max-w-[220px]">
                          <span className="truncate">“{query.trim()}”</span>
                          {onClearExternalQuery && (
                            <button
                              type="button"
                              onClick={onClearExternalQuery}
                              aria-label="Xóa từ khóa lọc"
                              className="text-[#8b2635] dark:text-[#e07b87] cursor-pointer shrink-0"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLevelFilter("all");
                        setTraditionFilter("all");
                        setCanonFilter("all");
                        setThemeFilter("all");
                        setOnlyFavorites(false);
                        onClearExternalQuery?.();
                      }}
                      className="font-medium text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                    >
                      Xóa lọc
                    </button>
                  </div>
                )}

                {mobileFilterSheetOpen &&
                  typeof document !== "undefined" &&
                  createPortal(
                    <div
                      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px] sm:hidden"
                      onClick={() => setMobileFilterSheetOpen(false)}
                    >
                      <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Bộ lọc bài kinh"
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
                              Bộ lọc bài kinh
                            </p>
                            <p className="text-[11px] text-[#6a665f] dark:text-[#9c9890] tabular-nums">
                              Đang khớp {filtered.length} / {SUTTA_LESSONS.length} bài
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setMobileFilterSheetOpen(false)}
                            aria-label="Đóng bộ lọc"
                            className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-4 space-y-3.5 overflow-y-auto overscroll-contain">
                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                              Bậc học
                            </p>
                            <SearchableSelect
                              ariaLabel="Lọc theo bậc học"
                              value={levelFilter}
                              onChange={(val) => setLevelFilter(val as StudyLevel | "all")}
                              clearValue="all"
                              placeholder="Tất cả bậc học"
                              activeTone={levelFilter !== "all" ? "forest" : "neutral"}
                              options={[
                                { value: "all", label: "Tất cả bậc học" },
                                ...STUDY_LEVELS.map((lvl) => ({
                                  value: lvl.id,
                                  label: `Bậc: ${lvl.title}`,
                                })),
                              ]}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                              Dòng văn bản
                            </p>
                            <SearchableSelect
                              ariaLabel="Lọc theo dòng văn bản"
                              value={traditionFilter}
                              onChange={(val) => setTraditionFilter(val as TraditionFilter)}
                              clearValue="all"
                              placeholder="Tất cả dòng văn bản"
                              activeTone={traditionFilter !== "all" ? "gold" : "neutral"}
                              options={TRADITION_OPTIONS.map((tr) => ({
                                value: tr.id,
                                label: tr.label,
                              }))}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                              Kinh điển
                            </p>
                            <SearchableSelect
                              ariaLabel="Lọc theo kinh điển"
                              value={canonFilter}
                              onChange={(val) => setCanonFilter(val as CanonFilter)}
                              clearValue="all"
                              placeholder={`Kinh điển (${canonCounts.all})`}
                              activeTone={canonFilter !== "all" ? "gold" : "neutral"}
                              options={[
                                { value: "all", label: `Kinh điển (${canonCounts.all})` },
                                {
                                  value: "dn",
                                  label: `Trường Bộ · DN (${canonCounts.dn})`,
                                  group: "Tam tạng Pāli (Nikāya)",
                                },
                                {
                                  value: "mn",
                                  label: `Trung Bộ · MN (${canonCounts.mn})`,
                                  group: "Tam tạng Pāli (Nikāya)",
                                },
                                {
                                  value: "sn",
                                  label: `Tương Ưng Bộ · SN (${canonCounts.sn})`,
                                  group: "Tam tạng Pāli (Nikāya)",
                                },
                                {
                                  value: "an",
                                  label: `Tăng Chi Bộ · AN (${canonCounts.an})`,
                                  group: "Tam tạng Pāli (Nikāya)",
                                },
                                {
                                  value: "kn",
                                  label: `Tiểu Bộ · Dhp / Snp (${canonCounts.kn})`,
                                  group: "Tam tạng Pāli (Nikāya)",
                                },
                                {
                                  value: "agama",
                                  label: `Đối chiếu A-hàm · Āgama (${canonCounts.agama})`,
                                  group: "A-hàm & Hán tạng",
                                },
                                {
                                  value: "taisho",
                                  label: `Hán tạng · Taishō (${canonCounts.taisho})`,
                                  group: "A-hàm & Hán tạng",
                                },
                                {
                                  value: "vietnam",
                                  label: `Di sản & Sử liệu VN (${canonCounts.vietnam})`,
                                  group: "Việt Nam",
                                },
                              ]}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                              Chủ đề
                            </p>
                            <SearchableSelect
                              ariaLabel="Lọc theo chủ đề"
                              value={themeFilter}
                              onChange={(val) => setThemeFilter(val as ThemeId | "all")}
                              clearValue="all"
                              placeholder="Tất cả chủ đề"
                              activeTone={themeFilter !== "all" ? "forest" : "neutral"}
                              options={[
                                { value: "all", label: "Tất cả chủ đề" },
                                ...SUTTA_THEMES.map((theme) => ({
                                  value: theme.id,
                                  label: theme.name,
                                })),
                              ]}
                            />
                          </div>
                          {favoritePodcastIds.length > 0 && (
                            <button
                              type="button"
                              aria-pressed={onlyFavorites}
                              onClick={() => setOnlyFavorites((prev) => !prev)}
                              className={`w-full h-10 px-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                                onlyFavorites
                                  ? "border-[#9c4c38]/70 bg-[#9c4c38]/12 dark:border-[#d88f7a]/70 dark:bg-[#d88f7a]/15 text-[#9c4c38] dark:text-[#e39b86]"
                                  : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
                              }`}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Heart className="w-3.5 h-3.5 text-[#9c4c38] dark:text-[#d88f7a]" fill="currentColor" />
                                <span>Chỉ hiện bài yêu thích</span>
                              </span>
                              <span className="font-mono text-[11px] tabular-nums opacity-80">
                                {favoritePodcastIds.length}
                              </span>
                            </button>
                          )}
                        </div>

                        <div className="px-4 pt-3 border-t border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-3 shrink-0">
                          <button
                            type="button"
                            disabled={activeFilterCount === 0}
                            onClick={() => {
                              setLevelFilter("all");
                              setTraditionFilter("all");
                              setCanonFilter("all");
                              setThemeFilter("all");
                              setOnlyFavorites(false);
                            }}
                            className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                          >
                            Xóa bộ lọc
                          </button>
                          <button
                            type="button"
                            onClick={() => setMobileFilterSheetOpen(false)}
                            className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                          >
                            Xem {filtered.length} bài
                          </button>
                        </div>
                      </div>
                    </div>,
                    document.body
                  )}
              </div>
            )}
          </div>

          {section === "practices" ? (
            filteredPractices.length === 0 ? (
              <div className="py-14 text-center space-y-2 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
                <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
                  Chưa tìm thấy bài thực tập phù hợp
                </p>
                {onClearExternalQuery && (
                  <button
                    type="button"
                    onClick={onClearExternalQuery}
                    className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
                  >
                    Xem lại toàn bộ bài thực tập
                  </button>
                )}
              </div>
            ) : (
            <HorizontalCardSlider
              itemCount={filteredPractices.length}
              resetKey={`practices-${query}`}
              label="Danh sách bài thực tập 3 phút"
            >
              {filteredPractices.map((item) => {
                const related = item.relatedSuttaId
                  ? SUTTA_LESSONS.find((s) => s.id === item.relatedSuttaId)
                  : undefined;
                return (
                  <article
                    key={item.id}
                    className="w-[82vw] max-w-[320px] sm:max-w-none sm:w-[310px] md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] shrink-0 snap-start p-4 sm:p-5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] flex flex-col gap-3.5"
                  >
                    <div className="space-y-2.5 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e] truncate">
                          {item.whenLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#5c5952] dark:text-[#a8a49c] tabular-nums shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                          {item.duration}
                        </span>
                      </div>
                      <h2 className="font-serif text-[17px] sm:text-lg leading-[1.3] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        {item.title}
                      </h2>
                      <p className="text-[13px] leading-relaxed text-[#5c5952] dark:text-[#b4b0a8]">
                        {item.essence}
                      </p>
                      <ol className="space-y-1.5 text-[13px] leading-relaxed text-[#2b2926] dark:text-[#d6d1c7] pt-0.5">
                        {item.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="font-mono text-xs text-[#1f4a3c] dark:text-[#89bda8] mt-0.5 shrink-0 tabular-nums">
                              {i + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="mt-auto pt-2.5 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-2">
                      <p className="text-xs italic text-[#1f4a3c] dark:text-[#89bda8] truncate min-w-0">
                        “{item.gentleCue}”
                      </p>
                      {related && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(related)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{related.refCode}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </HorizontalCardSlider>
            )
          ) : section === "stories" ? (
            filteredStories.length === 0 ? (
              <div className="py-14 text-center space-y-2 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
                <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
                  Chưa tìm thấy chuyện kể phù hợp
                </p>
                {onClearExternalQuery && (
                  <button
                    type="button"
                    onClick={onClearExternalQuery}
                    className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
                  >
                    Xem lại toàn bộ chuyện kể
                  </button>
                )}
              </div>
            ) : (
            <HorizontalCardSlider
              itemCount={filteredStories.length}
              resetKey={`stories-${query}`}
              label="Danh sách chuyện kể gia đình"
            >
              {filteredStories.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => {
                    setFamilySaved(false);
                    setActiveStory(story);
                  }}
                  className="w-[82vw] max-w-[320px] sm:max-w-none sm:w-[310px] md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] shrink-0 snap-start group text-left flex flex-col overflow-hidden rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] transition-colors cursor-pointer"
                >
                  {story.imageUrl && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#f2efe9] dark:bg-[#232724] shrink-0">
                      <SafeImage
                        src={story.imageUrl}
                        alt={`Minh họa thủy mặc câu chuyện ${story.title}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="flex-1 flex flex-col p-4 sm:p-[18px] gap-2">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5c5952] dark:text-[#9c9890]">
                      <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e] truncate">
                        {story.themeName} · {story.ageHint}
                      </span>
                      <span className="tabular-nums shrink-0 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {story.readMinutes}p
                      </span>
                    </div>
                    <h2 className="font-serif text-[17px] leading-[1.3] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] line-clamp-2">
                      {story.title}
                    </h2>
                    <p className="text-[13px] leading-[1.55] text-[#5c5952] dark:text-[#b4b0a8] line-clamp-2">
                      {story.lesson}
                    </p>
                    <div className="mt-auto pt-2.5 border-t border-[#e4dfd6]/70 dark:border-[#2a2f2b] flex items-center justify-between text-[13px] font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      <span className="inline-flex items-center gap-1">
                        <span>Đọc chuyện</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </HorizontalCardSlider>
            )
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center space-y-3 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
              <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
                Chưa tìm thấy bài kinh phù hợp
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearExternalQuery?.();
                  setLevelFilter("all");
                  setThemeFilter("all");
                  setTraditionFilter("all");
                  setCanonFilter("all");
                  setOnlyFavorites(false);
                }}
                className="mt-2 px-4 py-2 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
              >
                Xem lại toàn bộ bài kinh
              </button>
            </div>
          ) : suttaViewMode === "list" ? (
            <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] overflow-hidden">
              <div
                className={`divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] ${
                  filtered.length > 5
                    ? "max-h-[296px] overflow-y-auto overscroll-contain scroll-thin"
                    : ""
                }`}
              >
              {filtered.map((lesson, idx) => {
                const done = completedIds.includes(lesson.id);
                return (
                  <div
                    key={lesson.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 hover:bg-[#f2efe9]/50 dark:hover:bg-[#232724]/50 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson)}
                      className="min-w-0 flex-1 text-left flex flex-wrap sm:flex-nowrap items-baseline gap-x-3 gap-y-0.5 cursor-pointer"
                    >
                      <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] shrink-0 w-20">
                        {lesson.refCode}
                      </span>
                      <span className="font-serif text-[15px] font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                        {lesson.title}
                      </span>
                      <span className="text-xs text-[#868178] shrink-0 hidden md:inline">
                        {lesson.themeName}
                      </span>
                    </button>
                    <div className="flex items-center gap-2.5 shrink-0 text-xs">
                      {lesson.level === "advanced" && (() => {
                        const meta = getLessonAcademicMeta(lesson);
                        const tone = getConfidenceTone(meta.confidencePct);
                        return (
                          <span
                            title={`Ước lượng đồng thuận học thuật: ${meta.confidenceLabel}`}
                            className={`font-mono text-[11px] tabular-nums hidden sm:inline ${tone.text}`}
                          >
                            ~{meta.confidencePct}%
                          </span>
                        );
                      })()}
                      <span className="text-[#5c5952] dark:text-[#9c9890] tabular-nums">
                        {lesson.durationMinutes}p
                      </span>
                      {done && (
                        <Check
                          className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]"
                          aria-label="Đã học"
                        />
                      )}
                      {onToggleFavoritePodcast && (
                        <button
                          type="button"
                          onClick={() => onToggleFavoritePodcast(lesson.id)}
                          aria-label="Yêu thích"
                          className={`p-1 rounded cursor-pointer ${
                            favoritePodcastIds.includes(lesson.id)
                              ? "text-[#9c4c38] dark:text-[#d88f7a]"
                              : "text-[#868178] hover:text-[#9c4c38]"
                          }`}
                        >
                          <Heart
                            className="w-3.5 h-3.5"
                            fill={
                              favoritePodcastIds.includes(lesson.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
              {filtered.length > 5 && (
                <div className="px-4 sm:px-5 py-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4]/70 dark:bg-[#171a18] flex items-center justify-between text-[11px] text-[#868178]">
                  <span>{filtered.length} bài trong danh sách</span>
                  <span>Cuộn bên trong để xem thêm</span>
                </div>
              )}
            </div>
          ) : suttaViewMode === "flipboard" ? (
            <FlipboardSuttaDeck
              lessons={filtered}
              completedIds={completedIds}
              favoritePodcastIds={favoritePodcastIds}
              resetKey={`flip-${query}-${levelFilter}-${traditionFilter}-${canonFilter}-${themeFilter}-${onlyFavorites}`}
              onOpenLesson={onOpenLesson}
              onToggleFavoritePodcast={onToggleFavoritePodcast}
            />
          ) : (
            <HorizontalCardSlider
              itemCount={filtered.length}
              resetKey={`suttas-${query}-${levelFilter}-${traditionFilter}-${canonFilter}-${themeFilter}-${onlyFavorites}`}
              label="Thanh trượt thẻ bài kinh"
            >
              {filtered.map((lesson) => {
                const done = completedIds.includes(lesson.id);
                const isFav = favoritePodcastIds.includes(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className="group w-[82vw] max-w-[320px] sm:max-w-none sm:w-[310px] md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)] shrink-0 snap-start flex flex-col p-4 sm:p-5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#b8b1a4] dark:hover:border-[#424943] transition-colors"
                  >
                    {/* Row 1: Unified compact metadata line (Ref · Level [· %]  |  Done · Time) */}
                    <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5c5952] dark:text-[#9c9890] min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="font-mono font-medium text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                          {lesson.refCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {LEVEL_SHORT_LABELS[lesson.level]}
                        </span>
                        {lesson.level === "advanced" && (() => {
                          const meta = getLessonAcademicMeta(lesson);
                          const tone = getConfidenceTone(meta.confidencePct);
                          return (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                title={`Ước lượng đồng thuận học thuật: ${meta.confidenceLabel}`}
                                className={`font-mono tabular-nums shrink-0 ${tone.text}`}
                              >
                                ~{meta.confidencePct}%
                              </span>
                            </>
                          );
                        })()}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        {done && (
                          <span
                            title="Đã học"
                            aria-label="Đã học"
                            className="inline-flex items-center gap-0.5 text-[#1f4a3c] dark:text-[#89bda8] font-medium"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 opacity-80" />
                          <span>{lesson.durationMinutes}p</span>
                        </span>
                      </div>
                    </div>

                    {/* Row 2: Tappable Title + 1-line Source + 3-line Summary */}
                    <div className="mt-2.5 flex-1 flex flex-col gap-1.5 min-w-0">
                      <h2 className="font-serif text-[17px] sm:text-[18px] leading-[1.3] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson)}
                          className="text-left line-clamp-2 hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer"
                        >
                          {lesson.title}
                        </button>
                      </h2>
                      <p
                        title={lesson.collection}
                        className="text-[11.5px] italic text-[#6a665f] dark:text-[#9c9890] truncate"
                      >
                        {lesson.collection}
                      </p>
                      <p className="pt-1 text-[13px] leading-[1.58] text-[#5c5952] dark:text-[#b4b0a8] line-clamp-3">
                        {lesson.summary}
                      </p>
                    </div>

                    {/* Row 3: Single-line footer (Theme  |  Favorite · Listen · Read) */}
                    <div className="mt-3.5 pt-2.5 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-2 flex-nowrap">
                      <span
                        title={`${lesson.themeName} · ${lesson.wordDensity}`}
                        className="text-[11.5px] text-[#5c5952] dark:text-[#9c9890] truncate min-w-0"
                      >
                        {lesson.themeName}
                      </span>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {onToggleFavoritePodcast && (
                          <button
                            type="button"
                            onClick={() => onToggleFavoritePodcast(lesson.id)}
                            aria-label={
                              isFav
                                ? `Bỏ yêu thích bài ${lesson.title}`
                                : `Lưu bài ${lesson.title} vào yêu thích`
                            }
                            className={`w-8 h-8 inline-flex items-center justify-center rounded-md cursor-pointer transition-colors hover:bg-[#f2efe9] dark:hover:bg-[#232724] ${
                              isFav
                                ? "text-[#9c4c38] dark:text-[#d88f7a]"
                                : "text-[#868178] hover:text-[#9c4c38] dark:hover:text-[#d88f7a]"
                            }`}
                          >
                            <Heart
                              className="w-3.5 h-3.5"
                              fill={isFav ? "currentColor" : "none"}
                            />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson)}
                          className="ml-1 inline-flex items-center gap-1 text-[13px] font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{done ? "Đọc lại" : "Đọc bài"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </HorizontalCardSlider>
          )}
        </>
      )}
    </div>
  );
}
