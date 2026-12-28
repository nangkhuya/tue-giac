import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Check,
  ChevronDown,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { GlossaryTerm, SuttaLesson } from "../types/dharma";
import { SearchableSelect } from "./SearchableSelect";

interface GlossaryViewProps {
  savedTermIds: string[];
  customTerms?: GlossaryTerm[];
  onToggleSaveTerm: (termId: string) => void;
  onUpdateCustomTerm?: (term: GlossaryTerm) => void;
  onDeleteCustomTerm?: (termId: string) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  externalQuery?: string;
  onClearExternalQuery?: () => void;
}

type GlossarySort = "oldest" | "newest" | "az" | "za";
type LangPairMode = "all" | "pali" | "sanskrit" | "han" | "en";

const LANG_PAIR_OPTIONS: { value: LangPairMode; label: string }[] = [
  { value: "all", label: "Đa ngữ (tất cả)" },
  { value: "pali", label: "Pāli – Việt" },
  { value: "sanskrit", label: "Phạn – Việt" },
  { value: "han", label: "Hán – Việt" },
  { value: "en", label: "Anh – Việt" },
];

const GLOSSARY_ORDER_MAP = new Map<string, number>(
  GLOSSARY_TERMS.map((term, idx) => [term.id, idx])
);

export function GlossaryView({
  savedTermIds,
  customTerms = [],
  onToggleSaveTerm,
  onUpdateCustomTerm,
  onDeleteCustomTerm,
  onOpenLesson,
  externalQuery = "",
  onClearExternalQuery,
}: GlossaryViewProps) {
  const query = externalQuery;
  const [category, setCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<GlossarySort>("oldest");
  const [onlySaved, setOnlySaved] = useState(false);
  const [langPair, setLangPair] = useState<LangPairMode>("all");
  const [viewMode, setViewMode] = useState<"dictionary" | "pali-deck">(
    "dictionary"
  );
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [mobileFilterSheetOpen, setMobileFilterSheetOpen] = useState(false);

  useEffect(() => {
    if (!mobileFilterSheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileFilterSheetOpen]);

  const mobileFilterCount =
    (category !== "all" ? 1 : 0) + (langPair !== "all" ? 1 : 0);

  const cycleSort = () => {
    const order: GlossarySort[] = ["oldest", "newest", "az", "za"];
    const nextIdx = (order.indexOf(sortBy) + 1) % order.length;
    setSortBy(order[nextIdx]);
  };

  const sortShortLabel: Record<GlossarySort, string> = {
    oldest: "Cũ nhất",
    newest: "Mới nhất",
    az: "A → Z",
    za: "Z → A",
  };

  // Inline edit state for custom dictionary terms
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [editTermVi, setEditTermVi] = useState("");
  const [editPali, setEditPali] = useState("");
  const [editSanskrit, setEditSanskrit] = useState("");
  const [editHanViet, setEditHanViet] = useState("");
  const [editEnglish, setEditEnglish] = useState("");
  const [editCategory, setEditCategory] = useState("Từ vựng tự thêm");
  const [editShortDef, setEditShortDef] = useState("");

  const startEditCustomTerm = (term: GlossaryTerm) => {
    setEditingTermId(term.id);
    setEditTermVi(term.termVi);
    setEditPali(term.pali || "");
    setEditSanskrit(term.sanskrit || "");
    setEditHanViet(term.hanViet || "");
    setEditEnglish(term.english || "");
    setEditCategory(term.category || "Từ vựng tự thêm");
    setEditShortDef(term.shortDef || "");
    setExpandedIds((cur) => (cur.includes(term.id) ? cur : [...cur, term.id]));
  };

  const saveEditCustomTerm = (term: GlossaryTerm) => {
    const cleanTerm = editTermVi.trim();
    if (!cleanTerm) return;
    const cleanDef = editShortDef.trim() || term.shortDef;
    onUpdateCustomTerm?.({
      ...term,
      termVi: cleanTerm.slice(0, 80),
      pali: editPali.trim() ? editPali.trim().slice(0, 80) : undefined,
      sanskrit: editSanskrit.trim() ? editSanskrit.trim().slice(0, 80) : undefined,
      hanViet: editHanViet.trim() ? editHanViet.trim().slice(0, 40) : undefined,
      english: editEnglish.trim() ? editEnglish.trim().slice(0, 100) : undefined,
      category: editCategory.trim() || "Từ vựng tự thêm",
      shortDef: cleanDef.slice(0, 400),
      plainExplanation: cleanDef.slice(0, 1200),
    });
    setEditingTermId(null);
  };

  const allTerms = useMemo(
    () => [...customTerms, ...GLOSSARY_TERMS],
    [customTerms]
  );

  const totalSavedCount = useMemo(
    () => savedTermIds.length + customTerms.length,
    [savedTermIds.length, customTerms.length]
  );

  const termOrderMap = useMemo(() => {
    const map = new Map<string, number>(GLOSSARY_ORDER_MAP);
    customTerms.forEach((t, idx) => {
      map.set(t.id, GLOSSARY_TERMS.length + (customTerms.length - idx));
    });
    return map;
  }, [customTerms]);

  const toggleExpand = (id: string) => {
    setExpandedIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );
  };

  const categories = useMemo(
    () => Array.from(new Set(allTerms.map((t) => t.category))),
    [allTerms]
  );

  const savedPaliTerms = useMemo(
    () =>
      allTerms.filter(
        (term) =>
          (Boolean(term.isCustom) || savedTermIds.includes(term.id)) &&
          Boolean(term.pali)
      ),
    [allTerms, savedTermIds]
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allTerms.filter((term) => {
      const isSaved = Boolean(term.isCustom) || savedTermIds.includes(term.id);
      if (onlySaved && !isSaved) return false;
      if (langPair === "pali" && !term.pali) return false;
      if (langPair === "sanskrit" && !term.sanskrit) return false;
      if (langPair === "han" && !term.hanViet) return false;
      if (langPair === "en" && !term.english) return false;
      if (category !== "all" && term.category !== category) return false;
      if (!q) return true;
      return (
        term.termVi.toLowerCase().includes(q) ||
        (term.pali?.toLowerCase().includes(q) ?? false) ||
        (term.sanskrit?.toLowerCase().includes(q) ?? false) ||
        (term.hanViet?.toLowerCase().includes(q) ?? false) ||
        (term.english?.toLowerCase().includes(q) ?? false) ||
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
          return (termOrderMap.get(b.id) ?? 0) - (termOrderMap.get(a.id) ?? 0);
        case "oldest":
        default:
          return (termOrderMap.get(a.id) ?? 0) - (termOrderMap.get(b.id) ?? 0);
      }
    });
  }, [allTerms, query, category, sortBy, onlySaved, langPair, savedTermIds, termOrderMap]);

  return (
    <div className="space-y-5 pb-24 sm:pb-20 pt-5 sm:pt-7">
      <div className="flex items-center justify-between gap-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <h1 className="font-serif text-[20px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight truncate">
            Từ điển Phật học
          </h1>
          <span className="font-mono text-xs tabular-nums text-[#868178] shrink-0">
            {filtered.length}/{allTerms.length}
          </span>
        </div>

        <div className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("dictionary")}
            className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
            className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === "pali-deck"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            <span className="sm:hidden">Pāli ({savedPaliTerms.length})</span>
            <span className="hidden sm:inline">Thẻ Pāli ({savedPaliTerms.length})</span>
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
                          onClick={() =>
                            term.isCustom
                              ? onDeleteCustomTerm?.(term.id)
                              : onToggleSaveTerm(term.id)
                          }
                          aria-label={term.isCustom ? "Xóa từ tự thêm" : "Bỏ lưu từ này"}
                          className="p-1 text-[#8a6a33] dark:text-[#c9a96e] cursor-pointer"
                        >
                          {term.isCustom ? (
                            <Trash2 className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" fill="currentColor" />
                          )}
                        </button>
                      </div>
                      {(term.sanskrit || term.hanViet || term.english) && (
                        <p className="text-[11px] text-[#868178] no-justify">
                          {[
                            term.sanskrit ? `S: ${term.sanskrit}` : null,
                            term.hanViet ? `H: ${term.hanViet}` : null,
                            open && term.english ? `E: ${term.english}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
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
        {/* Mobile smart single-row toolbar */}
        <div className="flex sm:hidden items-center justify-between gap-2">
          <button
            type="button"
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              onlySaved
                ? "border-[#8a6a33] bg-[#8a6a33] text-[#faf8f4] dark:border-[#c9a96e] dark:bg-[#c9a96e] dark:text-[#161816]"
                : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
            }`}
          >
            <Bookmark
              className="w-3.5 h-3.5 shrink-0"
              fill={onlySaved ? "currentColor" : "none"}
            />
            <span className="tabular-nums">Đã lưu ({totalSavedCount})</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={cycleSort}
              aria-label={`Đổi sắp xếp (hiện tại: ${sortShortLabel[sortBy]})`}
              title="Chạm để đổi nhanh thứ tự sắp xếp"
              className={`inline-flex items-center gap-1 h-9 px-2.5 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                sortBy !== "oldest"
                  ? "border-[#8a6a33]/70 bg-[#f8f3e3] dark:border-[#c9a96e]/60 dark:bg-[#272318] text-[#8a6a33] dark:text-[#c9a96e]"
                  : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 shrink-0" />
              <span>{sortShortLabel[sortBy]}</span>
            </button>

            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={mobileFilterSheetOpen}
              onClick={() => setMobileFilterSheetOpen(true)}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mobileFilterCount > 0
                  ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                  : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Lọc</span>
              {mobileFilterCount > 0 && (
                <span className="font-mono text-[11px] tabular-nums opacity-90">
                  ({mobileFilterCount})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop / tablet controls */}
        <div className="hidden sm:flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-start gap-2 w-auto">
            <SearchableSelect
              ariaLabel="Lọc theo nhóm thuật ngữ"
              value={category}
              onChange={setCategory}
              clearValue="all"
              placeholder="Tất cả nhóm"
              activeTone={category !== "all" ? "forest" : "neutral"}
              className="w-52"
              options={[
                { value: "all", label: "Tất cả nhóm" },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />

            <SearchableSelect
              ariaLabel="Sắp xếp danh sách từ vựng"
              value={sortBy}
              onChange={(val) => setSortBy(val as GlossarySort)}
              searchable={false}
              showClear={false}
              leftIcon={<ArrowUpDown className="w-3.5 h-3.5" />}
              activeTone={sortBy !== "oldest" ? "gold" : "neutral"}
              className="w-40"
              options={[
                { value: "oldest", label: "Cũ nhất trước" },
                { value: "newest", label: "Mới nhất trước" },
                { value: "az", label: "A → Z" },
                { value: "za", label: "Z → A" },
              ]}
            />

            <SearchableSelect
              ariaLabel="Chọn cặp ngôn ngữ hiển thị"
              value={langPair}
              onChange={(val) => setLangPair(val as LangPairMode)}
              searchable={false}
              showClear={false}
              activeTone={langPair !== "all" ? "forest" : "neutral"}
              className="w-40"
              options={LANG_PAIR_OPTIONS}
            />

            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 h-[40px] px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onlySaved
                  ? "border-[#8a6a33] bg-[#8a6a33] text-[#faf8f4] dark:border-[#c9a96e] dark:bg-[#c9a96e] dark:text-[#161816]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5 shrink-0"
                fill={onlySaved ? "currentColor" : "none"}
              />
              <span className="tabular-nums truncate">Đã lưu ({totalSavedCount})</span>
            </button>
          </div>
        </div>

        {(category !== "all" || langPair !== "all" || onlySaved || query.trim() !== "") && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#868178] tabular-nums">
                Hiển thị {filtered.length} thuật ngữ
              </span>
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
                setCategory("all");
                setLangPair("all");
                setOnlySaved(false);
                onClearExternalQuery?.();
              }}
              className="text-[#8a6a33] dark:text-[#c9a96e] hover:underline underline-offset-4 cursor-pointer"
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
                aria-label="Lọc và sắp xếp từ điển"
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
                      Lọc & sắp xếp
                    </p>
                    <p className="text-[11px] text-[#6a665f] dark:text-[#9c9890] tabular-nums">
                      Đang khớp {filtered.length} / {allTerms.length} thuật ngữ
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

                <div className="p-4 space-y-4 overflow-y-auto overscroll-contain">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                      Nhóm thuật ngữ
                    </p>
                    <SearchableSelect
                      ariaLabel="Lọc theo nhóm thuật ngữ"
                      value={category}
                      onChange={setCategory}
                      clearValue="all"
                      placeholder="Tất cả nhóm"
                      activeTone={category !== "all" ? "forest" : "neutral"}
                      options={[
                        { value: "all", label: "Tất cả nhóm" },
                        ...categories.map((cat) => ({ value: cat, label: cat })),
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                      Cặp ngôn ngữ
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {LANG_PAIR_OPTIONS.map((opt) => {
                        const active = langPair === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setLangPair(opt.value)}
                            className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                                : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
                            }`}
                          >
                            {opt.value === "all" ? "Tất cả" : opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
                      Sắp xếp
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { value: "oldest" as const, label: "Cũ nhất trước" },
                          { value: "newest" as const, label: "Mới nhất trước" },
                          { value: "az" as const, label: "A → Z" },
                          { value: "za" as const, label: "Z → A" },
                        ] as const
                      ).map((opt) => {
                        const active = sortBy === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setSortBy(opt.value)}
                            className={`h-9 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? "border-[#8a6a33] bg-[#f8f3e3] dark:border-[#c9a96e] dark:bg-[#272318] text-[#8a6a33] dark:text-[#c9a96e]"
                                : "border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#1b1f1c] text-[#45423c] dark:text-[#c7c2b8]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="px-4 pt-3 border-t border-[#e4dfd6]/80 dark:border-[#262c27] flex items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    disabled={category === "all" && langPair === "all" && sortBy === "oldest"}
                    onClick={() => {
                      setCategory("all");
                      setLangPair("all");
                      setSortBy("oldest");
                    }}
                    className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    Đặt lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFilterSheetOpen(false)}
                    className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                  >
                    Xem {filtered.length} từ
                  </button>
                </div>
              </div>
            </div>,
            document.body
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
          {expandedIds.length > 0 && (
            <div className="flex items-center justify-between gap-3 text-xs text-[#6a665f] dark:text-[#9c9890]">
              <span>Đang mở {expandedIds.length} thuật ngữ</span>
              <button
                type="button"
                onClick={() => setExpandedIds([])}
                className="font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Thu gọn tất cả
              </button>
            </div>
          )}

          <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] overflow-hidden">
            <div
              className={`divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] ${
                filtered.length > 10
                  ? "max-h-[65vh] sm:max-h-[580px] overflow-y-auto overscroll-contain scroll-thin"
                  : ""
              }`}
            >
            {filtered.map((term) => {
              const isSaved = Boolean(term.isCustom) || savedTermIds.includes(term.id);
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
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <h2 className="font-serif text-[17px] sm:text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                            {term.termVi}
                          </h2>
                          {langPair === "pali" && term.pali && (
                            <span className="font-serif italic text-[15px] text-[#1f4a3c] dark:text-[#89bda8]">
                              {term.pali}
                            </span>
                          )}
                          {langPair === "sanskrit" && term.sanskrit && (
                            <span className="font-serif italic text-[15px] text-[#8a6a33] dark:text-[#c9a96e]">
                              {term.sanskrit}
                            </span>
                          )}
                          {langPair === "han" && term.hanViet && (
                            <span className="text-[15px] font-medium text-[#45423c] dark:text-[#d6d1c7]">
                              {term.hanViet}
                            </span>
                          )}
                          {langPair === "en" && term.english && (
                            <span className="text-[14px] text-[#1f4a3c] dark:text-[#89bda8]">
                              {term.english}
                            </span>
                          )}
                          {term.isCustom && (
                            <span className="text-[11px] font-medium text-[#8b2635] dark:text-[#e07b87]">
                              Tự thêm
                            </span>
                          )}
                        </div>
                        {langPair === "all" &&
                          (term.pali || term.sanskrit || term.hanViet || term.english) && (
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12px] sm:text-[12.5px] leading-snug text-[#5c5952] dark:text-[#a8a49c] no-justify">
                              {term.pali && (
                                <span title="Pāli">
                                  <span className="text-[#868178]">P: </span>
                                  <span className="font-serif italic text-[#1f4a3c] dark:text-[#89bda8]">
                                    {term.pali}
                                  </span>
                                </span>
                              )}
                              {term.sanskrit && (
                                <span title="Sanskrit (Phạn)">
                                  <span className="text-[#868178]">
                                    {term.pali ? "· " : ""}S:{" "}
                                  </span>
                                  <span className="font-serif italic text-[#8a6a33] dark:text-[#c9a96e]">
                                    {term.sanskrit}
                                  </span>
                                </span>
                              )}
                              {term.hanViet && (
                                <span title="Hán">
                                  <span className="text-[#868178]">
                                    {term.pali || term.sanskrit ? "· " : ""}H:{" "}
                                  </span>
                                  <span className="text-[#1e1d1a] dark:text-[#ece8e1]">
                                    {term.hanViet}
                                  </span>
                                </span>
                              )}
                              {term.english && (
                                <span title="English">
                                  <span className="text-[#868178]">
                                    {term.pali || term.sanskrit || term.hanViet ? "· " : ""}E:{" "}
                                  </span>
                                  <span className="text-[#45423c] dark:text-[#c7c2b8]">
                                    {term.english}
                                  </span>
                                </span>
                              )}
                            </div>
                          )}
                      </div>
                      <span className="hidden sm:inline text-xs text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                        {term.category}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {term.isCustom ? (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditCustomTerm(term);
                            }}
                            title="Sửa nghĩa từ vựng"
                            aria-label={`Sửa thuật ngữ ${term.termVi}`}
                            className="p-1.5 rounded-lg text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (editingTermId === term.id) setEditingTermId(null);
                              onDeleteCustomTerm?.(term.id);
                            }}
                            title="Xóa từ tự thêm"
                            aria-label={`Xóa thuật ngữ ${term.termVi}`}
                            className="p-1.5 rounded-lg text-[#868178] hover:text-[#8b4531] dark:hover:text-[#d88f7a] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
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
                      )}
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
                      {term.isCustom && editingTermId === term.id ? (
                        <div className="space-y-2.5 pt-2">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={editTermVi}
                              onChange={(e) => setEditTermVi(e.target.value)}
                              maxLength={80}
                              aria-label="Sửa từ hoặc cụm từ"
                              placeholder="Từ / cụm từ"
                              className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                            />
                            <input
                              type="text"
                              value={editPali}
                              onChange={(e) => setEditPali(e.target.value)}
                              maxLength={80}
                              aria-label="Sửa từ gốc Pāli"
                              placeholder="Pāli / Gốc từ (tùy chọn)"
                              className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs font-serif italic text-[#1e1d1a] dark:text-[#ece8e1] placeholder:font-sans placeholder:not-italic focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                            />
                            <SearchableSelect
                              value={editCategory}
                              onChange={setEditCategory}
                              ariaLabel="Sửa nhóm thuật ngữ"
                              placeholder="Chọn nhóm..."
                              options={Array.from(
                                new Set(["Từ vựng tự thêm", ...categories])
                              ).map((cat) => ({ value: cat, label: cat }))}
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              value={editSanskrit}
                              onChange={(e) => setEditSanskrit(e.target.value)}
                              maxLength={80}
                              aria-label="Sửa từ gốc tiếng Phạn"
                              placeholder="Phạn / Sanskrit (tùy chọn)"
                              className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs font-serif italic text-[#1e1d1a] dark:text-[#ece8e1] placeholder:font-sans placeholder:not-italic focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                            />
                            <input
                              type="text"
                              value={editHanViet}
                              onChange={(e) => setEditHanViet(e.target.value)}
                              maxLength={40}
                              aria-label="Sửa chữ Hán"
                              placeholder="Hán (tùy chọn)"
                              className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                            />
                            <input
                              type="text"
                              value={editEnglish}
                              onChange={(e) => setEditEnglish(e.target.value)}
                              maxLength={100}
                              aria-label="Sửa từ tiếng Anh"
                              placeholder="English (tùy chọn)"
                              className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={editShortDef}
                            onChange={(e) => setEditShortDef(e.target.value)}
                            maxLength={400}
                            aria-label="Sửa nghĩa hoặc ghi chú"
                            placeholder="Nghĩa / ghi chú cá nhân..."
                            className="w-full p-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs sm:text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingTermId(null)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Hủy</span>
                            </button>
                            <button
                              type="button"
                              disabled={!editTermVi.trim()}
                              onClick={() => saveEditCustomTerm(term)}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Lưu thay đổi</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6a665f] dark:text-[#9c9890] no-justify pt-2">
                            <span className="sm:hidden text-[#8a6a33] dark:text-[#c9a96e]">
                              {term.category}
                            </span>
                            {(term.pali || term.sanskrit || term.hanViet || term.english) && (
                              <span>
                                {[
                                  term.pali ? `P: ${term.pali}` : null,
                                  term.sanskrit ? `S: ${term.sanskrit}` : null,
                                  term.hanViet ? `H: ${term.hanViet}` : null,
                                  term.english ? `E: ${term.english}` : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            )}
                          </div>

                          <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed max-w-[68ch]">
                            {term.shortDef}
                          </p>
                          {term.plainExplanation && term.plainExplanation !== term.shortDef && (
                            <p className="text-sm text-[#5c5952] dark:text-[#b4b0a8] leading-relaxed max-w-[68ch]">
                              {term.plainExplanation}
                            </p>
                          )}
                          {term.dailyExample && (
                            <p className="text-sm text-[#2b2926] dark:text-[#d6d1c9] leading-relaxed max-w-[68ch]">
                              <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                                Ví dụ:{" "}
                              </span>
                              {term.dailyExample}
                            </p>
                          )}
                          {term.commonMisconception && (
                            <p className="text-xs text-[#8b4531] dark:text-[#d88f7a] leading-relaxed max-w-[68ch]">
                              <span className="font-medium">Tránh nhầm: </span>
                              {term.commonMisconception}
                            </p>
                          )}
                        </>
                      )}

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
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
