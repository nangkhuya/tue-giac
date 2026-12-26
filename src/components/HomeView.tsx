import { useState } from "react";
import { ArrowRight, Bell, Check, Clock, BookOpen, Cloud, Search, Wind } from "lucide-react";
import { FOCUS_PATHS } from "../data/focusPaths";
import { STUDY_LEVELS, SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import {
  ActiveTab,
  StudyLevel,
  SuttaLesson,
  ThemeId,
  UserProgress,
} from "../types/dharma";
import { SafeImage } from "./SafeImage";

interface HomeViewProps {
  progress: UserProgress;
  userEmail: string | null;
  syncStatus: "local" | "syncing" | "synced" | "error";
  onSignIn: () => void;
  onSelectLevel: (level: StudyLevel) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onSaveQuickPractice: (lesson: SuttaLesson) => void;
  onOpenQuickCalm: () => void;
  onOpenBell: () => void;
  onOpenSearch: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenTheme: (themeId: ThemeId) => void;
}

function getGentleGreeting(): { label: string; suggestion: string; whisper: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      label: "Chào buổi sáng bình an",
      suggestion: "Nếu bận, chỉ cần dành 5 phút đọc một ý ngắn trước khi vào việc.",
      whisper: "Ý nhỏ buổi sáng: Hôm nay, mình chọn lắng nghe thêm một nhịp trước khi phản ứng.",
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      label: "Một khoảng lặng giữa ngày",
      suggestion: "Thở chậm vài hơi và chọn một bài ngắn phù hợp với tâm trạng hôm nay.",
      whisper: "Ý nhỏ giữa ngày: Thả lỏng đôi vai và cho phép mình làm từng việc một.",
    };
  }
  return {
    label: "Chào buổi tối êm dịu",
    suggestion: "Trước khi nghỉ, bạn có thể nghe giọng đọc chậm hoặc viết vài dòng vào Sổ tay.",
    whisper: "Ý nhỏ buổi tối: Những việc chưa xong hôm nay có thể tạm đặt xuống để nghỉ ngơi.",
  };
}

export function HomeView({
  progress,
  userEmail,
  syncStatus,
  onSignIn,
  onSelectLevel,
  onOpenLesson,
  onSaveQuickPractice,
  onOpenQuickCalm,
  onOpenBell,
  onOpenSearch,
  onNavigate,
  onOpenTheme,
}: HomeViewProps) {
  const [quickDone, setQuickDone] = useState(false);
  const [selectedFocusId, setSelectedFocusId] = useState<string>(FOCUS_PATHS[0].id);

  const greeting = getGentleGreeting();

  const currentTier =
    STUDY_LEVELS.find((l) => l.id === progress.selectedLevel) || STUDY_LEVELS[0];

  const tierLessons = SUTTA_LESSONS.filter(
    (l) => l.level === progress.selectedLevel
  );

  const nextLesson =
    tierLessons.find((l) => !progress.completedSuttaIds.includes(l.id)) ||
    SUTTA_LESSONS.find((l) => !progress.completedSuttaIds.includes(l.id)) ||
    SUTTA_LESSONS[0];

  // Rotate a serene 5-minute bite-sized daily card based on day-of-year
  const dayIndex = Math.floor(Date.now() / 86_400_000) % SUTTA_LESSONS.length;
  const quickLesson = SUTTA_LESSONS[dayIndex];

  const completedCount = progress.completedSuttaIds.length;
  const totalCount = SUTTA_LESSONS.length;
  const featuredThemes = SUTTA_THEMES.filter((t) =>
    ["mindfulness", "impermanence", "compassion"].includes(t.id)
  );

  const activeFocusPath =
    FOCUS_PATHS.find((p) => p.id === selectedFocusId) || FOCUS_PATHS[0];
  const activeFocusLessons = activeFocusPath.lessonIds
    .map((id) => SUTTA_LESSONS.find((l) => l.id === id))
    .filter((l): l is SuttaLesson => Boolean(l));

  const handleQuickDone = () => {
    onSaveQuickPractice(quickLesson);
    setQuickDone(true);
  };

  const resumeLesson =
    progress.lastReading &&
    progress.lastReading.scrollPct >= 10 &&
    progress.lastReading.scrollPct < 96
      ? SUTTA_LESSONS.find((l) => l.id === progress.lastReading?.lessonId) || null
      : null;

  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-20 pb-10 sm:pb-16">
      {/* Split Hero */}
      <section className="pt-6 sm:pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs tracking-[0.14em] uppercase text-[#8a6a33] dark:text-[#c9a96e] font-medium no-justify">
                {greeting.label}
              </p>
              <p className="text-xs italic font-serif text-[#1f4a3c] dark:text-[#89bda8] pt-0.5 no-justify">
                {greeting.whisper}
              </p>
            </div>
            <h1 className="font-serif text-[clamp(2.15rem,4vw,3.35rem)] leading-[1.16] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Học kinh nhẹ nhàng, ứng dụng ngay trong đời sống
            </h1>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson)}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1f4a3c]"
              >
                <span>
                  {completedCount === 0
                    ? "Bắt đầu bài đầu tiên"
                    : "Học bài tiếp theo"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenQuickCalm}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wind className="w-4 h-4 text-[#1f4a3c] dark:text-[#89bda8]" />
                <span>Thở chậm 3 phút</span>
              </button>

              <button
                type="button"
                onClick={onOpenBell}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bell className="w-4 h-4 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span>Chuông ngồi yên</span>
              </button>

              <button
                type="button"
                onClick={onOpenSearch}
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] whitespace-nowrap shrink-0 cursor-pointer py-2"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Tìm nhanh (⌘K)</span>
              </button>
            </div>

            {resumeLesson && progress.lastReading && (
              <button
                type="button"
                onClick={() => onOpenLesson(resumeLesson)}
                className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-lg bg-[#f2efe9] dark:bg-[#202622] border border-[#e4dfd6] dark:border-[#2a2f2b] text-xs text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e] shrink-0" />
                <span className="truncate max-w-[230px] sm:max-w-none">
                  Đọc tiếp: <strong>{resumeLesson.title}</strong>
                </span>
                <span className="font-mono tabular-nums text-[#1f4a3c] dark:text-[#89bda8] shrink-0">
                  {progress.lastReading.scrollPct}%
                </span>
              </button>
            )}

            {/* Quiet Sync Status Strip */}
            <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
              <Cloud className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
              {userEmail ? (
                <span>
                  {syncStatus === "syncing"
                    ? `Đang đồng bộ (${userEmail})...`
                    : syncStatus === "error"
                    ? `Đồng bộ tạm gián đoạn (${userEmail})`
                    : `Đã đồng bộ Laptop & iPad (${userEmail})`}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="hover:text-[#1f4a3c] dark:hover:text-[#89bda8] underline underline-offset-4 cursor-pointer"
                >
                  Đăng nhập Google để đồng bộ Sổ tay giữa Laptop & iPad
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="h-full flex flex-col">
              <div className="relative overflow-hidden rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[380px]">
                <SafeImage
                  src="/src/assets/images/hero_zen_sanctuary_1798292994600.jpg"
                  alt="Bàn học yên tĩnh cạnh khung cửa gỗ với tách trà và ánh nắng sớm"
                  className="w-full h-full object-cover"
                  fallbackLabel="Không gian tĩnh lặng học Pháp"
                />
              </div>
            </figure>
          </div>
        </div>

        {/* Full-width quiet summary ribbon */}
        <div className="mt-10 lg:mt-12 border-y border-[#e4dfd6] dark:border-[#2a2f2b] py-5 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">Bậc học hiện tại</p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {currentTier.step} · {currentTier.title}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">Bài kinh đã học</p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
              {completedCount} / {totalCount} bài
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">Thuật ngữ đang ôn</p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
              {progress.savedTermIds.length} từ
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">Ghi chép sổ tay</p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
              {progress.journalEntries.length} mục
            </p>
          </div>
        </div>
      </section>

      {/* Quick 5-Minute Card for Busy Days */}
      <section className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f7f5] dark:bg-[#1a221e] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#1f4a3c] dark:text-[#89bda8] font-medium">
            <span>Ngày bận rộn · Chỉ 5 phút</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{quickLesson.refCode}</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            {quickLesson.title}
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce] max-w-[66ch]">
            <strong>Một ý nhớ:</strong> {quickLesson.keyTakeaways[0]}
          </p>
          <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[66ch]">
            <strong className="text-[#1e1d1a] dark:text-[#ece8e1]">Một việc nhỏ hôm nay:</strong>{" "}
            {quickLesson.dailyPractice.title}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
          <button
            type="button"
            disabled={quickDone}
            onClick={handleQuickDone}
            className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              quickDone
                ? "bg-[#e4ede7] dark:bg-[#23322a] text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                : "bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] cursor-pointer"
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {quickDone ? "Đã lưu vào Sổ tay hôm nay" : "Đã thực tập 5 phút"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenLesson(quickLesson)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            <span>Đọc bản đầy đủ & nghe đọc</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Short Need-Based Learning Paths */}
      <section className="space-y-6">
        <div className="max-w-[62ch]">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Lộ trình ngắn theo nhu cầu
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOCUS_PATHS.map((fp) => {
            const active = fp.id === selectedFocusId;
            return (
              <button
                key={fp.id}
                type="button"
                onClick={() => setSelectedFocusId(fp.id)}
                className={`text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#f2efe9] dark:bg-[#202622] border-[#1f4a3c] dark:border-[#78ad98]"
                    : "bg-white dark:bg-[#1b1f1c] border-[#e4dfd6] dark:border-[#2a2f2b] hover:border-[#b8b1a4]"
                }`}
              >
                <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e] font-medium">
                  {fp.durationHint}
                </p>
                <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  {fp.title}
                </h3>
                <p className="mt-1 text-xs text-[#5c5952] dark:text-[#a8a49c]">
                  {fp.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4">
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {activeFocusPath.title}
            </h3>
            <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] max-w-[70ch]">
              {activeFocusPath.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {activeFocusLessons.map((lesson, idx) => {
              const done = progress.completedSuttaIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson(lesson)}
                  className="text-left p-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] transition-colors space-y-1.5 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
                    <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
                      Ngày {idx + 1} · {lesson.refCode}
                    </span>
                    {done && (
                      <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                    )}
                  </div>
                  <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1] group-hover:text-[#1f4a3c] dark:group-hover:text-[#89bda8]">
                    {lesson.title}
                  </p>
                  <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] tabular-nums no-justify">
                    {lesson.durationMinutes} phút · {lesson.wordDensity}
                    {lesson.excerptPali && (
                      <span className="ml-1.5 font-serif italic text-[#1f4a3c] dark:text-[#89bda8]">
                        · Pāli–Việt
                      </span>
                    )}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>


      {/* Progressive Level Selector & Lesson Path */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Lộ trình theo căn cơ
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("quiz")}
            className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            Mở Ôn tập, Flashcards & Sơ đồ →
          </button>
        </div>

        {/* 3 Tier Selector */}
        <div
          role="tablist"
          aria-label="Chọn bậc học"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {STUDY_LEVELS.map((lvl) => {
            const isActive = progress.selectedLevel === lvl.id;
            const lvlLessons = SUTTA_LESSONS.filter((s) => s.level === lvl.id);
            const lvlDone = lvlLessons.filter((s) =>
              progress.completedSuttaIds.includes(s.id)
            ).length;

            return (
              <button
                key={lvl.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectLevel(lvl.id)}
                className={`text-left p-6 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] ${
                  isActive
                    ? "bg-[#f2efe9] dark:bg-[#202622] border-[#1f4a3c] dark:border-[#78ad98]"
                    : "bg-white dark:bg-[#1b1f1c] border-[#e4dfd6] dark:border-[#2a2f2b] hover:border-[#b8b1a4] dark:hover:border-[#424943]"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
                  <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                    {lvl.step} · {lvl.dailyPace}
                  </span>
                  <span className="tabular-nums">
                    {lvlDone}/{lvlLessons.length}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  {lvl.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                  {lvl.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                  {lvl.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Lessons List */}
        <div className="divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] border-y border-[#e4dfd6] dark:border-[#2a2f2b]">
          {tierLessons.map((lesson, idx) => {
            const done = progress.completedSuttaIds.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onOpenLesson(lesson)}
                className="w-full py-6 px-2 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-[#f2efe9]/60 dark:hover:bg-[#1f2320]/70 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c]"
              >
                <div className="flex items-start gap-4 sm:gap-6">
                  <span
                    className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-mono tabular-nums border ${
                      done
                        ? "bg-[#1f4a3c] border-[#1f4a3c] text-[#faf8f4] dark:bg-[#2f6b57] dark:border-[#2f6b57]"
                        : "border-[#c9c2b5] dark:border-[#3c423d] text-[#5c5952] dark:text-[#a8a49c]"
                    }`}
                  >
                    {done ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      String(idx + 1).padStart(2, "0")
                    )}
                  </span>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
                      <span className="font-mono">{lesson.refCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.themeName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.wordDensity}</span>
                      {lesson.excerptPali && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-serif italic text-[#1f4a3c] dark:text-[#89bda8]">
                            Pāli–Việt
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] group-hover:text-[#1f4a3c] dark:group-hover:text-[#89bda8] transition-colors">
                      {lesson.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[66ch]">
                      {lesson.summary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 pl-12 sm:pl-0 shrink-0 text-xs text-[#5c5952] dark:text-[#9c9890]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5" />
                    {lesson.durationMinutes} phút
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] whitespace-nowrap">
                    {done ? "Đọc lại" : "Học bài"}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curated Thematic Showcase */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Kinh điển theo chủ đề đời sống
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("library")}
            className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Xem tất cả 8 chủ đề →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredThemes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onOpenTheme(theme.id)}
              className="group text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] rounded-xl"
            >
              <div className="w-full overflow-hidden rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] aspect-[4/3]">
                <SafeImage
                  src={theme.imageUrl}
                  alt={theme.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackLabel={theme.name}
                />
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] group-hover:text-[#1f4a3c] dark:group-hover:text-[#89bda8] transition-colors">
                {theme.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
                {theme.shortDesc}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Quiet Invitation to 1:1 Dharma Teacher */}
      <section className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5">
          <SafeImage
            src="/src/assets/images/guide_quiet_courtyard_1798292998206.jpg"
            alt="Không gian thiền thất thanh tịnh nhìn ra vườn sỏi"
            className="w-full h-full object-cover aspect-[16/10] lg:aspect-auto lg:min-h-[280px]"
            fallbackLabel="Trò chuyện 1:1 cùng Thầy"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <p className="text-xs tracking-[0.12em] uppercase text-[#8a6a33] dark:text-[#c9a96e] font-medium">
            Đồng hành 1:1 · Đính kèm đoạn văn hoặc ảnh trang kinh
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Đọc gặp đoạn kinh khó hoặc tình huống khó gỡ?
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[54ch]">
            Chụp ảnh trang sách, dán đoạn kinh hoặc chia sẻ tình huống để nhận giải nghĩa ngắn gọn và gợi ý thực tập.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("guide")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Mở phòng học 1:1</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("glossary")}
              className="text-sm font-medium text-[#5c5952] dark:text-[#b4b0a8] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors cursor-pointer py-2"
            >
              Tra nhanh từ điển thuật ngữ →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
