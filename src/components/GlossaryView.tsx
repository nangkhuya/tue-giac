import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  ChevronDown,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { SuttaLesson } from "../types/dharma";

interface GlossaryViewProps {
  savedTermIds: string[];
  onToggleSaveTerm: (termId: string) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

type GlossarySort = "oldest" | "newest" | "az" | "za";

const GLOSSARY_ORDER_MAP = new Map<string, number>(
  GLOSSARY_TERMS.map((term, idx) => [term.id, idx])
);

export function GlossaryView({
  savedTermIds,
  onToggleSaveTerm,
  onOpenLesson,
}: GlossaryViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<GlossarySort>("oldest");
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyPali, setOnlyPali] = useState(false);
  const [viewMode, setViewMode] = useState<"dictionary" | "pali-deck">(
    "dictionary"
  );
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const toggleExpand = (id: string) => {
    setExpandedIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );
  };

  const categories = useMemo(
    () => Array.from(new Set(GLOSSARY_TERMS.map((t) => t.category))),
    []
  );

  const savedPaliTerms = useMemo(
    () =>
      GLOSSARY_TERMS.filter(
        (term) => savedTermIds.includes(term.id) && Boolean(term.pali)
      ),
    [savedTermIds]
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = GLOSSARY_TERMS.filter((term) => {
      if (onlySaved && !savedTermIds.includes(term.id)) return false;
      if (onlyPali && !term.pali) return false;
      if (category !== "all" && term.category !== category) return false;
      if (!q) return true;
      return (
        term.termVi.toLowerCase().includes(q) ||
        (term.pali?.toLowerCase().includes(q) ?? false) ||
        (term.sanskrit?.toLowerCase().includes(q) ?? false) ||
        (term.hanViet?.toLowerCase().includes(q) ?? false) ||
        term.shortDef.toLowerCase().includes(q) ||
        term.plainExplanation.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "az":
          return a.termVi.localeCompare(b.termVi, "vi", {
            sensitivity: "base",
          });
        case "za":
          return b.termVi.localeCompare(a.termVi, "vi", {
            sensitivity: "base",
          });
        case "newest":
          return (
            (GLOSSARY_ORDER_MAP.get(b.id) ?? 0) -
            (GLOSSARY_ORDER_MAP.get(a.id) ?? 0)
          );
        case "oldest":
        default:
          return (
            (GLOSSARY_ORDER_MAP.get(a.id) ?? 0) -
            (GLOSSARY_ORDER_MAP.get(b.id) ?? 0)
          );
      }
    });
  }, [query, category, sortBy, onlySaved, onlyPali, savedTermIds]);

  return (
    <div className="space-y-5 pb-16 pt-5 sm:pt-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-serif text-[23px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight">
            Từ điển Phật học
          </h1>
          <span className="font-mono text-xs tabular-nums text-[#868178]">
            {filtered.length}/{GLOSSARY_TERMS.length}
          </span>
        </div>

        <div className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("dictionary")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "dictionary"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Tra cứu
          </button>
          <button
            type="button"
            onClick={() => setViewMode("pali-deck")}
            title="Ôn nhẹ các từ Pāli đã lưu theo dạng thẻ lật"
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "pali-deck"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Thẻ Pāli ({savedPaliTerms.length})
          </button>
        </div>
      </div>

      {viewMode === "pali-deck" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
              Chạm từng thẻ để nhớ lại nghĩa tiếng Việt thật nhẹ nhàng, không chấm điểm.
            </p>
            {revealedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setRevealedIds([])}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Úp lại toàn bộ thẻ</span>
              </button>
            )}
          </div>

          {savedPaliTerms.length === 0 ? (
            <div className="py-16 text-center space-y-3 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
              <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
                Bạn chưa lưu từ Pāli nào
              </p>
              <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
                Bấm biểu tượng dấu trang ở bất kỳ thuật ngữ nào để gom vào danh sách ôn nhẹ.
              </p>
              <button
                type="button"
                onClick={() => setViewMode("dictionary")}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] cursor-pointer"
              >
                Mở từ điển
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedPaliTerms.map((term) => {
                const open = revealedIds.includes(term.id);
                return (
                  <div
                    key={term.id}
                    className={`p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 min-h-[170px] ${
                      open
                        ? "border-[#1f4a3c]/40 bg-[#f4f7f5] dark:bg-[#1a221e]"
                        : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif italic text-xl font-semibold text-[#1f4a3c] dark:text-[#89bda8]">
                          {term.pali}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSaveTerm(term.id)}
                          aria-label="Bỏ lưu từ này"
                          className="p-1 text-[#8a6a33] dark:text-[#c9a96e] cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4" fill="currentColor" />
                        </button>
                      </div>
                      {term.hanViet && (
                        <p className="text-[11px] text-[#868178] no-justify">
                          Hán: {term.hanViet}
                        </p>
                      )}
                      {open ? (
                        <div className="pt-2 border-t border-[#1f4a3c]/15 space-y-1.5">
                          <p className="font-serif font-semibold text-base text-[#1e1d1a] dark:text-[#ece8e1]">
                            {term.termVi}
                          </p>
                          <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#b4b0a8]">
                            {term.shortDef}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-[#868178] pt-3 italic">
                          Thử nhớ nghĩa tiếng Việt trong vài giây...
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleReveal(term.id)}
                      className="self-start text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 cursor-pointer"
                    >
                      {open ? "Ẩn nghĩa để tự ôn" : "Hiện nghĩa tiếng Việt"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Controls */}
      <div className="space-y-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="flex flex-col lg:flex-row gap-2 lg:items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#868178] pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm Việt, Pāli, Sanskrit, Hán..."
              aria-label="Tra cứu thuật ngữ"
              className="w-full h-10 pl-9 pr-8 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative">
              <select
                aria-label="Lọc theo nhóm thuật ngữ"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`appearance-none h-10 pl-3 pr-7 rounded-lg border text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40 transition-colors ${
                  category !== "all"
                    ? "border-[#1f4a3c]/50 bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                    : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
                }`}
              >
                <option value="all">Tất cả nhóm</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2" />
              <select
                aria-label="Sắp xếp danh sách từ vựng"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as GlossarySort)}
                className={`appearance-none h-10 pl-8 pr-7 rounded-lg border text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40 transition-colors ${
                  sortBy !== "oldest"
                    ? "border-[#8a6a33]/50 bg-[#f8f3e3] dark:bg-[#272318] text-[#8a6a33] dark:text-[#c9a96e]"
                    : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
                }`}
              >
                <option value="oldest">Cũ nhất trước</option>
                <option value="newest">Mới nhất trước</option>
                <option value="az">Chữ cái A → Z</option>
                <option value="za">Chữ cái Z → A</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#868178] pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>

            <button
              type="button"
              onClick={() => setOnlyPali((prev) => !prev)}
              className={`inline-flex items-center gap-1 h-10 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onlyPali
                  ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
              }`}
            >
              <span className="font-serif italic">Pāli</span>
              <span>– Việt</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onlySaved
                  ? "border-[#8a6a33] bg-[#8a6a33] text-[#faf8f4] dark:border-[#c9a96e] dark:bg-[#c9a96e] dark:text-[#161816]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={onlySaved ? "currentColor" : "none"}
              />
              <span className="tabular-nums">Đã lưu ({savedTermIds.length})</span>
            </button>
          </div>
        </div>

        {(category !== "all" || onlyPali || onlySaved || query.trim() !== "") && (
          <div className="flex items-center justify-between text-xs pt-0.5">
            <span className="text-[#868178] tabular-nums">
              Hiển thị {filtered.length} thuật ngữ
            </span>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setOnlyPali(false);
                setOnlySaved(false);
                setQuery("");
              }}
              className="text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 cursor-pointer"
            >
              Xóa lọc
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Term List (collapsed by default) */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center space-y-2 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
          <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
            Chưa tìm thấy thuật ngữ phù hợp
          </p>
          <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
            Bạn có thể thử từ khác hoặc hỏi trực tiếp ở mục Học 1:1 cùng Thầy.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs text-[#6a665f] dark:text-[#9c9890]">
            <span>
              {expandedIds.length > 0
                ? `Đang mở ${expandedIds.length} thuật ngữ · bấm để thu gọn`
                : "Bấm vào từng từ để mở giải nghĩa"}
            </span>
            {expandedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setExpandedIds([])}
                className="font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Thu gọn tất cả
              </button>
            )}
          </div>

          <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] overflow-hidden">
            <div
              className={`divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] ${
                filtered.length > 10
                  ? "max-h-[65vh] sm:max-h-[580px] overflow-y-auto overscroll-contain scroll-thin"
                  : ""
              }`}
            >
            {filtered.map((term) => {
              const isSaved = savedTermIds.includes(term.id);
              const isOpen = expandedIds.includes(term.id);
              const relatedLessons = term.relatedSuttaIds
                .map((id) => SUTTA_LESSONS.find((s) => s.id === id))
                .filter((s): s is SuttaLesson => Boolean(s));

              return (
                <article
                  key={term.id}
                  className={
                    isOpen ? "bg-[#faf8f4]/70 dark:bg-[#181b19]" : ""
                  }
                >
                  <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 hover:bg-[#f2efe9]/50 dark:hover:bg-[#232724]/50 transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleExpand(term.id)}
                      aria-expanded={isOpen}
                      className="flex-1 min-w-0 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] rounded-md"
                    >
                      <div className="min-w-0 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h2 className="font-serif text-[17px] sm:text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                          {term.termVi}
                        </h2>
                        {term.pali && (
                          <span className="font-serif italic text-[15px] text-[#1f4a3c] dark:text-[#89bda8]">
                            {term.pali}
                          </span>
                        )}
                      </div>
                      <span className="hidden sm:inline text-xs text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                        {term.category}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSaveTerm(term.id);
                        }}
                        aria-label={isSaved ? "Bỏ lưu thuật ngữ" : "Lưu thuật ngữ"}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isSaved
                            ? "text-[#8a6a33] dark:text-[#c9a96e] bg-[#f2efe9] dark:bg-[#232724]"
                            : "text-[#868178] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
                        }`}
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleExpand(term.id)}
                        aria-expanded={isOpen}
                        aria-label={isOpen ? `Thu gọn ${term.termVi}` : `Mở giải nghĩa ${term.termVi}`}
                        className="p-1.5 rounded-lg text-[#6a665f] dark:text-[#9c9890] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#1f4a3c] dark:text-[#89bda8]" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 space-y-3 border-t border-[#e4dfd6]/60 dark:border-[#262b27]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6a665f] dark:text-[#9c9890] no-justify pt-2">
                        <span className="sm:hidden text-[#8a6a33] dark:text-[#c9a96e]">
                          {term.category}
                        </span>
                        {(term.sanskrit || term.hanViet) && (
                          <span>
                            {[
                              term.sanskrit ? `Sanskrit: ${term.sanskrit}` : null,
                              term.hanViet ? `Hán: ${term.hanViet}` : null,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed max-w-[68ch]">
                        {term.shortDef}
                      </p>
                      <p className="text-sm text-[#5c5952] dark:text-[#b4b0a8] leading-relaxed max-w-[68ch]">
                        {term.plainExplanation}
                      </p>
                      <p className="text-sm text-[#2b2926] dark:text-[#d6d1c9] leading-relaxed max-w-[68ch]">
                        <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                          Ví dụ:{" "}
                        </span>
                        {term.dailyExample}
                      </p>
                      <p className="text-xs text-[#8b4531] dark:text-[#d88f7a] leading-relaxed max-w-[68ch]">
                        <span className="font-medium">Tránh nhầm: </span>
                        {term.commonMisconception}
                      </p>

                      {relatedLessons.length > 0 && (
                        <div className="pt-3 border-t border-[#e4dfd6]/70 dark:border-[#2a2f2b] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                          <span className="text-[#5c5952] dark:text-[#9c9890]">
                            Gặp trong:
                          </span>
                          {relatedLessons.map((lesson) => (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => onOpenLesson(lesson)}
                              className="inline-flex items-center gap-1 font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span>
                                {lesson.refCode} · {lesson.title}
                              </span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
            </div>
            {filtered.length > 10 && (
              <div className="px-4 sm:px-5 py-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4]/70 dark:bg-[#171a18] flex items-center justify-between text-[11px] text-[#868178]">
                <span className="tabular-nums">{filtered.length} thuật ngữ</span>
                <span>Cuộn bên trong để xem thêm</span>
              </div>
            )}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
