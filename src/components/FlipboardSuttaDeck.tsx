import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  Heart,
} from "lucide-react";
import { getConfidenceTone, getLessonAcademicMeta } from "../data/academicSources";
import { SUTTA_THEMES } from "../data/suttas";
import { StudyLevel, SuttaLesson } from "../types/dharma";
import { SafeImage } from "./SafeImage";

const LEVEL_SHORT_LABELS: Record<StudyLevel, string> = {
  beginner: "Sơ tâm",
  intermediate: "Tiến tu",
  advanced: "Quán chiếu",
};

interface FlipboardSuttaDeckProps {
  lessons: SuttaLesson[];
  completedIds: string[];
  favoritePodcastIds: string[];
  resetKey: string;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onStartPodcast: (lessons: SuttaLesson[], startIndex: number) => void;
  onToggleFavoritePodcast?: (lessonId: string) => void;
}

export function FlipboardSuttaDeck({
  lessons,
  completedIds,
  favoritePodcastIds,
  resetKey,
  onOpenLesson,
  onStartPodcast,
  onToggleFavoritePodcast,
}: FlipboardSuttaDeckProps) {
  const [index, setIndex] = useState(0);
  const [flipDir, setFlipDir] = useState<"next" | "prev" | null>(null);
  const [animTick, setAnimTick] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const pointerStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIndex(0);
    setFlipDir(null);
  }, [resetKey]);

  const safeIndex = Math.min(index, Math.max(0, lessons.length - 1));
  const lesson = lessons[safeIndex];

  const goTo = (nextIdx: number, dir: "next" | "prev") => {
    if (lessons.length <= 1) return;
    const bounded = Math.max(0, Math.min(lessons.length - 1, nextIdx));
    if (bounded === safeIndex) return;
    setFlipDir(dir);
    setIndex(bounded);
    setAnimTick((t) => t + 1);
  };

  const handleNext = () => {
    if (safeIndex < lessons.length - 1) goTo(safeIndex + 1, "next");
  };

  const handlePrev = () => {
    if (safeIndex > 0) goTo(safeIndex - 1, "prev");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goTo(safeIndex + 1, "next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goTo(safeIndex - 1, "prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    pointerStartX.current = e.clientX;
    pointerStartY.current = e.clientY;
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null || pointerStartY.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    const dy = e.clientY - pointerStartY.current;
    pointerStartX.current = null;
    pointerStartY.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  if (!lesson) return null;

  const done = completedIds.includes(lesson.id);
  const isFav = favoritePodcastIds.includes(lesson.id);
  const theme = SUTTA_THEMES.find((t) => t.id === lesson.themeId);
  const themeImage = theme?.imageUrl;
  const progressPct =
    lessons.length > 1 ? ((safeIndex + 1) / lessons.length) * 100 : 100;

  return (
    <div
      ref={containerRef}
      className="space-y-4 select-none"
      role="region"
      aria-label="Chế độ đọc tạp chí lật trang kiểu Flipboard"
    >
      {/* Magazine Stage with stacked depth & 3D flip */}
      <div className="relative perspective-[1600px]">
        {/* Subtle stacked page edge behind the active magazine sheet */}
        {lessons.length > 1 && safeIndex < lessons.length - 1 && (
          <div
            aria-hidden="true"
            className="hidden sm:block absolute inset-x-3 -bottom-1.5 top-2 rounded-2xl border border-[#e4dfd6]/80 dark:border-[#262c27] bg-[#f2efe9]/75 dark:bg-[#171b18] -z-10"
          />
        )}

        <article
          key={`${lesson.id}-${animTick}`}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
            pointerStartY.current = null;
          }}
          className={`relative rounded-2xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] overflow-hidden shadow-[0_14px_38px_-24px_rgba(22,54,46,0.28)] touch-pan-y ${
            flipDir === "next"
              ? "flipboard-page-next"
              : flipDir === "prev"
              ? "flipboard-page-prev"
              : ""
          }`}
        >
          {/* Top Editorial Masthead Bar */}
          <div className="px-5 sm:px-7 py-3 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-3 text-[11.5px] text-[#5c5952] dark:text-[#9c9890]">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <span className="font-mono font-semibold text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                {lesson.refCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{LEVEL_SHORT_LABELS[lesson.level]}</span>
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

            <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
              {done && (
                <span className="inline-flex items-center gap-1 font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                  <span className="hidden sm:inline">Đã học</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 opacity-75" />
                <span>{lesson.durationMinutes} phút</span>
              </span>
              <span className="font-mono text-[#868178] border-l border-[#e4dfd6] dark:border-[#2a2f2b] pl-2.5">
                {String(safeIndex + 1).padStart(2, "0")}/{String(lessons.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Magazine Spread Content (fixed height across all lessons) */}
          <div className="grid grid-cols-1 md:grid-cols-12 h-[540px] sm:h-[560px] md:h-[430px] overflow-hidden">
            {/* Visual / Cover Column */}
            <div className="md:col-span-5 relative h-[180px] sm:h-[200px] md:h-full overflow-hidden bg-[#f2efe9] dark:bg-[#161917] flex flex-col justify-between shrink-0">
              {themeImage ? (
                <>
                  <div className="absolute inset-0">
                    <SafeImage
                      src={themeImage}
                      alt={lesson.themeName}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                    />
                  </div>
                  <div className="relative mt-auto p-4 sm:p-6 space-y-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#f0ddb4] no-justify truncate">
                      {lesson.themeName}
                    </p>
                    <p className="font-serif italic text-[13px] leading-snug text-white/95 line-clamp-2 no-justify">
                      {lesson.collection}
                    </p>
                  </div>
                </>
              ) : (
                <div className="h-full p-5 sm:p-7 flex flex-col justify-between bg-[#f4f7f5] dark:bg-[#18201c]">
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8a6a33] dark:text-[#c9a96e] no-justify truncate">
                    {lesson.themeName}
                  </p>
                  <div className="space-y-1.5 min-w-0">
                    <p
                      aria-hidden="true"
                      className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1f4a3c]/18 dark:text-[#89bda8]/20 leading-none select-none truncate no-justify"
                    >
                      {lesson.refCode}
                    </p>
                    <p className="font-serif italic text-base sm:text-lg lg:text-xl text-[#1f4a3c] dark:text-[#89bda8] leading-snug line-clamp-2 no-justify">
                      {lesson.paliTitle}
                    </p>
                  </div>
                  <p className="text-xs italic text-[#5c5952] dark:text-[#a8a49c] border-t border-[#1f4a3c]/15 pt-2.5 truncate no-justify">
                    {lesson.collection}
                  </p>
                </div>
              )}
            </div>

            {/* Editorial Text Column */}
            <div className="md:col-span-7 h-[360px] sm:h-[360px] md:h-full min-h-0 p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-3 overflow-hidden">
              <div className="space-y-3 min-h-0 overflow-hidden">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl sm:text-[26px] lg:text-[28px] leading-[1.2] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson)}
                      className="text-left line-clamp-2 hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer"
                    >
                      {lesson.title}
                    </button>
                  </h2>
                  <p className="text-xs sm:text-[13px] italic text-[#6a665f] dark:text-[#9c9890] truncate no-justify">
                    {lesson.paliTitle}
                  </p>
                </div>

                {/* Magazine Pull-Quote */}
                <blockquote className="pl-3.5 border-l-2 border-[#8a6a33]/65 dark:border-[#c9a96e]/65 font-serif italic text-[14px] sm:text-[15.5px] leading-[1.58] text-[#2b2926] dark:text-[#dfd9ce] line-clamp-3 md:line-clamp-4">
                  “{lesson.excerptVi}”
                </blockquote>

                <p className="text-[13px] sm:text-[13.5px] leading-[1.58] text-[#5c5952] dark:text-[#b4b0a8] line-clamp-2 md:line-clamp-3">
                  {lesson.summary}
                </p>
              </div>

              {/* Single-line Magazine Footer Actions */}
              <div className="mt-auto shrink-0 pt-3.5 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  {onToggleFavoritePodcast && (
                    <button
                      type="button"
                      onClick={() => onToggleFavoritePodcast(lesson.id)}
                      aria-label={
                        isFav
                          ? `Bỏ yêu thích bài ${lesson.title}`
                          : `Lưu bài ${lesson.title} vào nghe yêu thích`
                      }
                      className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#e4dfd6] dark:border-[#343934] transition-colors cursor-pointer ${
                        isFav
                          ? "text-[#9c4c38] dark:text-[#d88f7a] border-[#9c4c38]/40"
                          : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#9c4c38]"
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={isFav ? "currentColor" : "none"}
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onStartPodcast(lessons, safeIndex)}
                    title={`Nghe bài ${lesson.title}`}
                    aria-label={`Nghe bài ${lesson.title}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#e4dfd6] dark:border-[#343934] text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer"
                  >
                    <Headphones className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson)}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>Đọc bài đầy đủ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>

      {/* Flip Navigation Bar */}
      {lessons.length > 1 && (
        <div className="flex items-center justify-between gap-3 px-1">
          <button
            type="button"
            onClick={handlePrev}
            disabled={safeIndex === 0}
            aria-label="Lật về trang trước"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Trang trước</span>
          </button>

          <div className="flex-1 max-w-[320px] flex flex-col items-center gap-1.5">
            <div className="w-full h-1 rounded-full bg-[#e4dfd6] dark:bg-[#2a2f2b] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#8b2635] dark:bg-[#e07b87] transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-[#6a665f] dark:text-[#9c9890] tabular-nums no-justify">
              Trang {safeIndex + 1} / {lessons.length}
              <span className="hidden sm:inline"> · Vuốt hoặc phím ← → để lật</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={safeIndex >= lessons.length - 1}
            aria-label="Lật sang trang tiếp"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c]/50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span className="hidden sm:inline">Trang sau</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
