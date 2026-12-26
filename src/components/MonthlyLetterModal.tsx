import { useEffect, useMemo } from "react";
import { BookmarkPlus, X } from "lucide-react";
import { SUTTA_LESSONS } from "../data/suttas";
import { MoodType, UserProgress } from "../types/dharma";
import { MOOD_META } from "./MoodCheckCard";

interface MonthlyLetterModalProps {
  progress: UserProgress;
  onClose: () => void;
  onSaveLetterToJournal: (title: string, content: string) => void;
}

export function MonthlyLetterModal({
  progress,
  onClose,
  onSaveLetterToJournal,
}: MonthlyLetterModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const report = useMemo(() => {
    const now = new Date();
    const cutoff = now.getTime() - 30 * 86_400_000;
    const recentEntries = progress.journalEntries.filter((e) => {
      const t = Date.parse(e.date);
      return Number.isFinite(t) && t >= cutoff;
    });
    const recentMoods = progress.moodLogs.filter((m) => {
      const t = Date.parse(m.dateKey);
      return Number.isFinite(t) && t >= cutoff;
    });

    const moodCounts: Record<MoodType, number> = {
      peaceful: 0,
      grateful: 0,
      reflective: 0,
      stressed: 0,
    };
    recentMoods.forEach((m) => {
      moodCounts[m.mood] += 1;
    });

    const topMoodEntry = (Object.entries(moodCounts) as [MoodType, number][])
      .sort((a, b) => b[1] - a[1])[0];

    const favoriteQuote = recentEntries.find((e) => e.type === "quote")
      ?? progress.journalEntries.find((e) => e.type === "quote");

    const completedTitles = SUTTA_LESSONS.filter((s) =>
      progress.completedSuttaIds.includes(s.id)
    )
      .slice(-3)
      .map((s) => s.title);

    const monthLabel = new Intl.DateTimeFormat("vi-VN", {
      month: "long",
      year: "numeric",
    }).format(now);

    const letterText = [
      `Thân gửi chính mình của ${monthLabel},`,
      "",
      recentEntries.length > 0
        ? `Trong 30 ngày vừa qua, bạn đã dành những khoảng dừng dịu dàng để viết xuống ${recentEntries.length} trang ghi chép${
            completedTitles.length > 0
              ? ` và ghé thăm những bài học như: ${completedTitles.join(", ")}.`
              : "."
          }`
        : "Dù tháng qua bạn bận rộn và chưa kịp viết nhiều dòng ghi chép, chỉ cần bạn mở ứng dụng và thở chậm lại một chút hôm nay đã là điều rất đáng trân trọng.",
      recentMoods.length > 0 && topMoodEntry[1] > 0
        ? `Khi nhìn lại ${recentMoods.length} ngày bạn ghé ghi cảm xúc, trạng thái xuất hiện nhiều nhất là “${MOOD_META[topMoodEntry[0]].label}” (${topMoodEntry[1]} ngày). Cảm xúc nào ghé thăm — vui hay mệt — đều chỉ là những vị khách đi ngang qua mặt hồ tâm.`
        : "Mỗi khi bạn biết nhận ra mình đang mệt, đang căng hay đang bình an — ngay khoảnh khắc ấy chánh niệm đã có mặt.",
      favoriteQuote
        ? `Một câu đáng giữ lại bên mình: “${favoriteQuote.content.slice(0, 220)}${
            favoriteQuote.content.length > 220 ? "..." : ""
          }”`
        : "Sang tháng mới, chỉ cần giữ một bước nhỏ mỗi ngày: bớt vội một chút, lắng nghe trọn vẹn thêm một câu nói.",
      "",
      "Không cần so sánh với ai, cũng không cần ép mình phải hoàn hảo. Chúc bạn một tháng mới nhẹ nhàng và đủ ấm.",
    ].join("\n");

    return {
      monthLabel,
      letterText,
      recentCount: recentEntries.length,
      moodCount: recentMoods.length,
    };
  }, [progress]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="monthly-letter-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#f9f1e1] dark:bg-[#211d17] border border-[#d6c6a8] dark:border-[#3c3424] p-7 sm:p-9 space-y-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.12em] font-semibold text-[#8a6a33] dark:text-[#c9a96e] no-justify">
              Tổng kết nhẹ cuối tháng
            </p>
            <h2
              id="monthly-letter-title"
              className="font-serif text-2xl font-semibold text-[#3a2f22] dark:text-[#ece8e1]"
            >
              Thư gửi bản thân · {report.monthLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thư"
            className="p-2 text-[#6b5b47] dark:text-[#a8a49c] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 font-serif text-[16px] leading-[1.88] text-[#3a2f22] dark:text-[#e4dfd6]">
          {report.letterText.split("\n\n").map((block, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {block}
            </p>
          ))}
        </div>

        <div className="pt-4 border-t border-[#d6c6a8] dark:border-[#3c3424] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#6b5b47] dark:text-[#a8a49c]">
            Không chấm điểm · Không tạo áp lực chuỗi ngày
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSaveLetterToJournal(
                  `Thư gửi bản thân (${report.monthLabel})`,
                  report.letterText
                );
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Lưu thư vào Sổ tay</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#d6c6a8] dark:border-[#3c3424] text-xs font-medium text-[#3a2f22] dark:text-[#ece8e1] cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
