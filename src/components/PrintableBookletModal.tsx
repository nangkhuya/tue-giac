import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { SUTTA_LESSONS } from "../data/suttas";
import { UserProgress } from "../types/dharma";
import { formatViDate } from "../utils/storage";
import { MOOD_META } from "./MoodCheckCard";

interface PrintableBookletModalProps {
  progress: UserProgress;
  onClose: () => void;
}

/**
 * Print-ready personal Dharma booklet overlay.
 * Uses native window.print() (no window.open popups) so users on Laptop & iPad
 * can print or Save as PDF cleanly with Vietnamese diacritics and justified prose.
 */
export function PrintableBookletModal({
  progress,
  onClose,
}: PrintableBookletModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const completedLessons = SUTTA_LESSONS.filter((s) =>
    progress.completedSuttaIds.includes(s.id)
  );
  const quotes = progress.journalEntries.filter((e) => e.type === "quote");
  const reflections = progress.journalEntries.filter((e) => e.type !== "quote");

  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/55 backdrop-blur-[2px] p-4 sm:p-8 print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bản in Sổ tay Tuệ Giác"
        onClick={(e) => e.stopPropagation()}
        className="max-w-[800px] mx-auto rounded-2xl bg-white text-[#1e1d1a] border border-[#e4dfd6] shadow-2xl overflow-hidden print:rounded-none print:border-0 print:shadow-none print:max-w-none"
      >
        {/* Non-printing toolbar */}
        <div className="print:hidden sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-4 bg-[#faf8f4] border-b border-[#e4dfd6]">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1e1d1a]">
              Xem trước Sách học & Sổ tay cá nhân
            </p>
            <p className="text-xs text-[#5c5952] no-justify">
              Nhấn In / Lưu PDF để xuất thành tệp PDF đẹp trên Laptop hoặc iPad.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] text-[#faf8f4] text-xs font-medium cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In / Lưu PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bản in"
              className="p-2 text-[#5c5952] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Booklet Content */}
        <div className="p-8 sm:p-12 space-y-10 print:p-6">
          <header className="text-center space-y-3 border-b border-[#e4dfd6] pb-8">
            <p className="font-serif text-lg text-[#8a6a33] no-justify">༄༅</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] no-ornament">
              Sổ Tay Tu Học — Tuệ Giác
            </h1>
            <p className="text-xs text-[#5c5952] text-center">
              Xuất ngày {formatViDate(new Date().toISOString())} ·{" "}
              {completedLessons.length} bài kinh đã đọc ·{" "}
              {progress.journalEntries.length} trang ghi chép
            </p>
          </header>

          {completedLessons.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] border-b border-[#e4dfd6] pb-2">
                Tóm tắt các bài kinh đã đọc
              </h2>
              <div className="space-y-4">
                {completedLessons.map((lesson) => (
                  <div key={lesson.id} className="space-y-1 break-inside-avoid">
                    <p className="text-xs font-mono text-[#8a6a33] no-justify">
                      {lesson.refCode} · {lesson.collection}
                    </p>
                    <h3 className="font-serif text-lg font-semibold text-[#1e1d1a]">
                      {lesson.title}
                    </h3>
                    <p className="font-serif text-sm leading-relaxed text-[#2b2926]">
                      {lesson.summary}
                    </p>
                    <p className="text-xs italic text-[#5c5952]">
                      Thực tập: {lesson.dailyPractice.title}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {quotes.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] border-b border-[#e4dfd6] pb-2">
                Những câu kinh & trích dẫn đã lưu
              </h2>
              <div className="space-y-4">
                {quotes.map((q) => (
                  <blockquote
                    key={q.id}
                    className="space-y-1 pl-4 border-l-2 border-[#8a6a33]/50 break-inside-avoid"
                  >
                    <p className="font-serif italic text-[15px] leading-relaxed text-[#1e1d1a]">
                      “{q.content}”
                    </p>
                    <p className="text-xs text-[#5c5952] no-justify">
                      {q.title} {q.refCode ? `(${q.refCode})` : ""} ·{" "}
                      {formatViDate(q.date)}
                    </p>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {reflections.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] border-b border-[#e4dfd6] pb-2">
                Ghi chép & quán chiếu cá nhân
              </h2>
              <div className="space-y-5">
                {reflections.map((entry) => (
                  <article key={entry.id} className="space-y-1.5 break-inside-avoid">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-base font-semibold text-[#1e1d1a]">
                        {entry.title}
                      </h3>
                      <span className="text-[11px] font-mono text-[#5c5952] shrink-0">
                        {formatViDate(entry.date)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#2b2926] whitespace-pre-wrap">
                      {entry.content}
                    </p>
                    {entry.application && (
                      <p className="text-xs text-[#1f4a3c]">
                        Thực tập: {entry.application}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {progress.moodLogs.length > 0 && (
            <section className="space-y-3 break-inside-avoid">
              <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] border-b border-[#e4dfd6] pb-2">
                Nhật ký cảm xúc gần đây
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {progress.moodLogs.slice(0, 14).map((m) => (
                  <div key={m.dateKey} className="flex items-baseline gap-2">
                    <span className="font-mono text-[#5c5952]">{m.dateKey}</span>
                    <span className="font-medium">{MOOD_META[m.mood].label}</span>
                    {m.note && (
                      <span className="text-[#5c5952] truncate">— {m.note}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
