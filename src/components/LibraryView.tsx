import { useMemo, useState } from "react";
import { ArrowRight, Check, Clock, Search, X } from "lucide-react";
import { STUDY_LEVELS, SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import { StudyLevel, SuttaLesson, ThemeId } from "../types/dharma";

interface LibraryViewProps {
  completedIds: string[];
  initialTheme: ThemeId | "all";
  onOpenLesson: (lesson: SuttaLesson) => void;
}

export function LibraryView({
  completedIds,
  initialTheme,
  onOpenLesson,
}: LibraryViewProps) {
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<StudyLevel | "all">("all");
  const [themeFilter, setThemeFilter] = useState<ThemeId | "all">(initialTheme);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUTTA_LESSONS.filter((lesson) => {
      if (levelFilter !== "all" && lesson.level !== levelFilter) return false;
      if (themeFilter !== "all" && lesson.themeId !== themeFilter) return false;
      if (!q) return true;
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.paliTitle.toLowerCase().includes(q) ||
        lesson.refCode.toLowerCase().includes(q) ||
        lesson.summary.toLowerCase().includes(q) ||
        lesson.themeName.toLowerCase().includes(q)
      );
    });
  }, [query, levelFilter, themeFilter]);

  return (
    <div className="space-y-10 pb-16 pt-8">
      <div className="space-y-3 max-w-[66ch]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
          Thư viện kinh điển theo chủ đề
        </h1>
        <p className="text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
          Mỗi bài kinh đều có mã tham chiếu gốc, tóm tắt giữ trọn ý chính, bài giảng dễ hiểu, ví dụ tránh hiểu sai và một bước thực tập nhỏ trong ngày.
        </p>
      </div>

      {/* Search & Level Filter Bar */}
      <div className="space-y-5">
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5c5952] dark:text-[#9c9890]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên kinh, mã kinh (Dhp, SN 36.6, MN 10)..."
              aria-label="Tìm kiếm bài kinh"
              className="w-full min-h-[44px] pl-10 pr-9 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Lọc theo bậc học"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={levelFilter === "all"}
              onClick={() => setLevelFilter("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                levelFilter === "all"
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              Tất cả bậc
            </button>
            {STUDY_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={levelFilter === lvl.id}
                onClick={() => setLevelFilter(lvl.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  levelFilter === lvl.id
                    ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                {lvl.title}
              </button>
            ))}
          </div>
        </div>

        {/* Theme filter bar */}
        <div className="flex flex-wrap gap-2 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
          <button
            type="button"
            onClick={() => setThemeFilter("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              themeFilter === "all"
                ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Tất cả chủ đề
          </button>
          {SUTTA_THEMES.map((theme) => {
            const active = themeFilter === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeFilter(theme.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? "border-[#1f4a3c] bg-[#1f4a3c] text-[#faf8f4] dark:border-[#2f6b57] dark:bg-[#2f6b57]"
                    : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                {theme.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center space-y-3 border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl">
          <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
            Chưa tìm thấy bài kinh phù hợp
          </p>
          <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
            Bạn thử xóa bộ lọc hoặc gõ một từ khóa ngắn hơn (ví dụ: tâm, từ bi, vô thường).
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setLevelFilter("all");
              setThemeFilter("all");
            }}
            className="mt-2 px-4 py-2 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
          >
            Xem lại toàn bộ bài kinh
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((lesson) => {
            const done = completedIds.includes(lesson.id);
            return (
              <article
                key={lesson.id}
                className="flex flex-col justify-between p-6 sm:p-7 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#b8b1a4] dark:hover:border-[#424943] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
                        {lesson.refCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.levelLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.wordDensity}</span>
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-[#1f4a3c] dark:text-[#89bda8] font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Đã học
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-xl sm:text-[22px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                    {lesson.title}
                  </h2>
                  <p className="text-xs italic text-[#5c5952] dark:text-[#9c9890]">
                    {lesson.collection}
                  </p>
                  <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#b4b0a8] pt-1">
                    {lesson.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs text-[#5c5952] dark:text-[#9c9890]">
                    <span>{lesson.themeName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {lesson.durationMinutes} phút
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{done ? "Đọc lại" : "Đọc bài"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
