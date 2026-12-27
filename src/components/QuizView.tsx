import { useMemo, useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { QUIZ_QUESTIONS } from "../data/quizzes";
import { SUTTA_LESSONS } from "../data/suttas";
import { QuizAttempt, QuizQuestion, QuizScope, SuttaLesson } from "../types/dharma";
import { formatViDate } from "../utils/storage";

interface QuizViewProps {
  completedSuttaIds: string[];
  attempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

export function QuizView({
  completedSuttaIds,
  attempts,
  onRecordAttempt,
  onOpenLesson,
}: QuizViewProps) {
  const [selectedScope, setSelectedScope] = useState<QuizScope | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const weeklyCount = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => q.scope === "weekly").length,
    []
  );

  const startQuiz = (scope: QuizScope) => {
    let pool: QuizQuestion[];
    if (scope === "weekly") {
      pool = QUIZ_QUESTIONS.filter((q) => q.scope === "weekly");
    } else if (scope === "monthly") {
      pool = [...QUIZ_QUESTIONS];
    } else {
      const fromCompleted = QUIZ_QUESTIONS.filter((q) =>
        completedSuttaIds.includes(q.suttaId)
      );
      pool = fromCompleted.length >= 2 ? fromCompleted : QUIZ_QUESTIONS.slice(0, 6);
    }

    setSelectedScope(scope);
    setQuestions(pool);
    setCurrentIdx(0);
    setPicked(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handleSelectOption = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === questions[currentIdx].correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const scopeLabel =
        selectedScope === "weekly"
          ? "Ôn tập tuần"
          : selectedScope === "monthly"
          ? "Ôn tập tháng"
          : "Ôn lại bài đã học";
      const reviewedTopics = Array.from(
        new Set(questions.map((q) => q.refCode))
      );
      onRecordAttempt({
        id: `quiz-${Date.now()}`,
        date: new Date().toISOString(),
        scopeLabel,
        correctCount,
        totalCount: questions.length,
        reviewedTopics,
      });
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="max-w-[780px] mx-auto space-y-8">
      <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] max-w-[60ch]">
        Mục đích của ôn tập là để nhớ sâu hơn những điều cốt lõi và nhận ra các hiểu nhầm dễ gặp trong thực hành.
      </p>

      {/* Mode selection */}
      {!selectedScope && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => startQuiz("weekly")}
              className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] text-left transition-colors cursor-pointer space-y-2.5"
            >
              <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] tabular-nums">
                {weeklyCount} câu · Khoảng 5 phút
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Ôn tập tuần
              </h2>
              <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] leading-relaxed">
                Gợi nhớ nhanh các điểm chính từ những bài kinh căn bản và trung cấp.
              </p>
            </button>

            <button
              type="button"
              onClick={() => startQuiz("monthly")}
              className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] text-left transition-colors cursor-pointer space-y-2.5"
            >
              <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] tabular-nums">
                {QUIZ_QUESTIONS.length} câu · Khoảng 12 phút
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Ôn tập tháng
              </h2>
              <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] leading-relaxed">
                Tổng hợp toàn bộ 3 bậc học kèm câu hỏi phân biệt hiểu đúng — hiểu sai.
              </p>
            </button>

            <button
              type="button"
              onClick={() => startQuiz("topic")}
              className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] text-left transition-colors cursor-pointer space-y-2.5"
            >
              <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] tabular-nums">
                {completedSuttaIds.length > 0
                  ? `${completedSuttaIds.length} bài đã đánh dấu`
                  : "Gợi ý mở đầu"}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Theo bài đã học
              </h2>
              <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] leading-relaxed">
                Chỉ tập trung củng cố kiến thức từ các bài kinh bạn vừa đi qua.
              </p>
            </button>
          </div>

          {/* Attempt History */}
          {attempts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Các lần ôn tập gần đây
              </h2>
              <div className="divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] border-y border-[#e4dfd6] dark:border-[#2a2f2b]">
                {attempts.slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 text-[#1e1d1a] dark:text-[#ece8e1]">
                      <span className="font-medium">{a.scopeLabel}</span>
                      <span aria-hidden="true" className="text-[#868178]">·</span>
                      <span className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                        {formatViDate(a.date)}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#1f4a3c] dark:text-[#89bda8] tabular-nums">
                      Nắm vững {a.correctCount}/{a.totalCount} câu
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Active Quiz Question */}
      {selectedScope && !finished && currentQuestion && (
        <div className="p-4 sm:p-8 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-5 sm:space-y-6">
          <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
            <span className="tabular-nums font-medium">
              Câu {currentIdx + 1} / {questions.length}
            </span>
            <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
              {currentQuestion.refCode}
            </span>
          </div>

          <div className="h-1 w-full bg-[#e4dfd6] dark:bg-[#2a2f2b] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1f4a3c] dark:bg-[#78ad98] transition-all duration-300"
              style={{
                width: `${((currentIdx + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="font-serif text-xl sm:text-2xl leading-snug font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = picked === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              let styleClass =
                "border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] dark:hover:border-[#78ad98]";

              if (picked !== null) {
                if (isCorrect) {
                  styleClass =
                    "border-[#1f4a3c] dark:border-[#78ad98] bg-[#f1f6f3] dark:bg-[#1b2922] text-[#1e1d1a] dark:text-[#ece8e1]";
                } else if (isPicked) {
                  styleClass =
                    "border-[#9e4f39] dark:border-[#d88f7a] bg-[#fdf5f2] dark:bg-[#291d1a] text-[#1e1d1a] dark:text-[#ece8e1]";
                } else {
                  styleClass =
                    "border-[#e4dfd6]/60 dark:border-[#2a2f2b]/60 bg-transparent text-[#868178] dark:text-[#78746d]";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full p-3.5 sm:p-4 rounded-lg border text-left text-sm sm:text-[15px] leading-relaxed flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-3 transition-colors ${styleClass} ${
                    picked === null ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span>{opt}</span>
                  {picked !== null && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] shrink-0 sm:mt-0.5 whitespace-nowrap">
                      <Check className="w-4 h-4 shrink-0" />
                      Đúng ý kinh
                    </span>
                  )}
                  {picked !== null && isPicked && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8b4531] dark:text-[#d88f7a] shrink-0 sm:mt-0.5 whitespace-nowrap">
                      <X className="w-4 h-4 shrink-0" />
                      Xem lại
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="p-5 rounded-lg bg-[#f2efe9] dark:bg-[#202622] space-y-2">
              <p className="text-xs font-semibold text-[#8a6a33] dark:text-[#c9a96e]">
                Giải thích ngắn gọn
              </p>
              <p className="text-sm leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
                {currentQuestion.explanation}
              </p>
              {(() => {
                const lesson = SUTTA_LESSONS.find(
                  (s) => s.id === currentQuestion.suttaId
                );
                if (!lesson) return null;
                return (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="pt-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Đọc lại bài “{lesson.title}” ({lesson.refCode}) →
                  </button>
                );
              })()}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedScope(null)}
              className="text-xs sm:text-sm text-[#5c5952] dark:text-[#9c9890] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Đổi chế độ</span>
              <span className="hidden sm:inline">Đổi chế độ ôn tập</span>
            </button>

            {picked !== null && (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs sm:text-sm font-medium hover:bg-[#183a2f] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIdx + 1 >= questions.length ? (
                    <>
                      <span className="sm:hidden">Hoàn thành</span>
                      <span className="hidden sm:inline">Hoàn thành buổi ôn</span>
                    </>
                  ) : (
                    "Câu tiếp theo"
                  )}
                </span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Finished Summary */}
      {selectedScope && finished && (
        <div className="p-5 sm:p-8 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-5 sm:space-y-6 text-center">
          <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
            Đã hoàn thành buổi ôn tập
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
            Bạn nắm vững {correctCount} / {questions.length} câu
          </h2>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[48ch] mx-auto">
            {correctCount === questions.length
              ? "Rất sáng rõ! Giờ mình chỉ cần giữ tinh thần nhẹ nhàng đó và thử vận dụng một điểm nhỏ trong sinh hoạt hôm nay."
              : "Mỗi câu chưa đúng là một dịp quý để nhìn lại một hiểu nhầm nhỏ. Bạn có thể đọc lại các bài kinh vừa ôn bất cứ lúc nào."}
          </p>
          <div className="flex items-center justify-center gap-2.5 sm:gap-4 pt-2">
            <button
              type="button"
              onClick={() => startQuiz(selectedScope)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-xs sm:text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Ôn lại lần nữa</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedScope(null)}
              className="flex-1 sm:flex-none px-3 sm:px-5 py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs sm:text-sm font-medium hover:bg-[#183a2f] cursor-pointer whitespace-nowrap"
            >
              Về trang Ôn tập
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
