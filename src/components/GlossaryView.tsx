import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, Search, X } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { SuttaLesson } from "../types/dharma";

interface GlossaryViewProps {
  savedTermIds: string[];
  onToggleSaveTerm: (termId: string) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

export function GlossaryView({
  savedTermIds,
  onToggleSaveTerm,
  onOpenLesson,
}: GlossaryViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [onlySaved, setOnlySaved] = useState(false);
  const [onlyPali, setOnlyPali] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(GLOSSARY_TERMS.map((t) => t.category))),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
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
  }, [query, category, onlySaved, onlyPali, savedTermIds]);

  return (
    <div className="space-y-10 pb-16 pt-8">
      <div className="space-y-3 max-w-[66ch]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
          Từ điển Phật học nhỏ
        </h1>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5c5952] dark:text-[#9c9890]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Gõ từ cần tra (ví dụ: chánh niệm, dukkha, xả)..."
              aria-label="Tra cứu thuật ngữ"
              className="w-full min-h-[44px] pl-10 pr-9 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setOnlyPali((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onlyPali
                  ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
              }`}
            >
              <span className="font-serif italic">Pāli</span>
              <span>– Việt</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 min-h-[42px] rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                onlySaved
                  ? "border-[#8a6a33] bg-[#8a6a33] text-[#faf8f4] dark:border-[#c9a96e] dark:bg-[#c9a96e] dark:text-[#161816]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={onlySaved ? "currentColor" : "none"}
              />
              <span className="tabular-nums">
                Đã lưu ({savedTermIds.length})
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === "all"
                ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#5c5952] dark:text-[#a8a49c]"
            }`}
          >
            Tất cả nhóm
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#5c5952] dark:text-[#a8a49c]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Term Cards */}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((term) => {
            const isSaved = savedTermIds.includes(term.id);
            const relatedLessons = term.relatedSuttaIds
              .map((id) => SUTTA_LESSONS.find((s) => s.id === id))
              .filter((s): s is SuttaLesson => Boolean(s));

            return (
              <article
                key={term.id}
                className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e]">
                        {term.category}
                      </p>
                      <h2 className="mt-0.5 font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        {term.termVi}
                        {term.pali && (
                          <span className="ml-2 font-serif italic font-normal text-lg text-[#1f4a3c] dark:text-[#89bda8]">
                            {term.pali}
                          </span>
                        )}
                      </h2>
                      {(term.sanskrit || term.hanViet) && (
                        <p className="mt-1 text-xs text-[#5c5952] dark:text-[#9c9890] no-justify">
                          {[
                            term.sanskrit ? `Sanskrit: ${term.sanskrit}` : null,
                            term.hanViet ? `Hán: ${term.hanViet}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSaveTerm(term.id)}
                      aria-label={isSaved ? "Bỏ lưu thuật ngữ" : "Lưu thuật ngữ"}
                      className={`p-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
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
                  </div>

                  <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                    {term.shortDef}
                  </p>
                  <p className="text-sm text-[#5c5952] dark:text-[#b4b0a8] leading-relaxed">
                    {term.plainExplanation}
                  </p>
                  <p className="text-sm text-[#2b2926] dark:text-[#d6d1c9] leading-relaxed">
                    <span className="font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      Ví dụ:{" "}
                    </span>
                    {term.dailyExample}
                  </p>
                  <p className="text-xs text-[#8b4531] dark:text-[#d88f7a] leading-relaxed">
                    <span className="font-medium">Tránh nhầm: </span>
                    {term.commonMisconception}
                  </p>
                </div>

                {relatedLessons.length > 0 && (
                  <div className="pt-3 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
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
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
