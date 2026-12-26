import { useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { SUTTA_LESSONS, SUTTA_THEMES } from "../data/suttas";
import { JournalEntry, SuttaLesson, UserProgress } from "../types/dharma";
import { exportProgressJson, formatViTime } from "../utils/storage";
import { RichText } from "./RichText";

interface JournalViewProps {
  progress: UserProgress;
  onAddEntry: (title: string, content: string, application: string) => void;
  onDeleteEntry: (id: string) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

export function JournalView({
  progress,
  onAddEntry,
  onDeleteEntry,
  onOpenLesson,
}: JournalViewProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [application, setApplication] = useState("");
  const [filterType, setFilterType] = useState<"all" | JournalEntry["type"]>(
    "all"
  );

  const completedLessons = SUTTA_LESSONS.filter((s) =>
    progress.completedSuttaIds.includes(s.id)
  );

  const filteredEntries = progress.journalEntries.filter((e) =>
    filterType === "all" ? true : e.type === filterType
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddEntry(
      title.trim() || "Ghi chép tu học hôm nay",
      content.trim(),
      application.trim()
    );
    setTitle("");
    setContent("");
    setApplication("");
  };

  return (
    <div className="space-y-12 pt-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3 max-w-[64ch]">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Sổ tay học Pháp hằng ngày
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
            Lưu giữ riêng tư ngay trên thiết bị của bạn — tổng hợp những bài kinh đã học, điều vận dụng trong ngày và lời dạy từ phòng học 1:1.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportProgressJson(progress)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Sao lưu sổ tay (.json)</span>
        </button>
      </div>

      {/* Systematic summary of learned knowledge */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
          Hệ thống hóa kiến thức đã học ({completedLessons.length}/
          {SUTTA_LESSONS.length} bài)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUTTA_THEMES.map((theme) => {
            const themeLessons = SUTTA_LESSONS.filter(
              (s) => s.themeId === theme.id
            );
            const doneCount = themeLessons.filter((s) =>
              progress.completedSuttaIds.includes(s.id)
            ).length;
            return (
              <div
                key={theme.id}
                className="p-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
                  <span>{theme.name}</span>
                  <span className="font-mono tabular-nums text-[#1f4a3c] dark:text-[#89bda8]">
                    {doneCount}/{themeLessons.length}
                  </span>
                </div>
                <div className="h-1 rounded-full bg-[#e4dfd6] dark:bg-[#2a2f2b] overflow-hidden">
                  <div
                    className="h-full bg-[#1f4a3c] dark:bg-[#78ad98]"
                    style={{
                      width: `${
                        themeLessons.length > 0
                          ? (doneCount / themeLessons.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Daily Reflection Form */}
      <section className="p-6 sm:p-8 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
          Ghi lại một điều học & vận dụng hôm nay
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề ngắn (ví dụ: Dừng 3 giây trước khi trả lời...)"
            aria-label="Tiêu đề ghi chép"
            className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="Hôm nay mình học được điều gì, hoặc đã quan sát thấy tâm mình phản ứng thế nào?"
            aria-label="Nội dung ghi chép"
            className="w-full p-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
          />
          <input
            type="text"
            value={application}
            onChange={(e) => setApplication(e.target.value)}
            placeholder="Bước nhỏ mình muốn tiếp tục thử ngày mai (không bắt buộc)"
            aria-label="Ứng dụng tiếp theo"
            className="w-full min-h-[42px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          />
          <div className="pt-1">
            <button
              type="submit"
              disabled={!content.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>Lưu vào Sổ tay</span>
            </button>
          </div>
        </form>
      </section>

      {/* Journal Timeline */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3">
          <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Trang sổ đã lưu ({filteredEntries.length})
          </h2>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622]">
            {(
              [
                ["all", "Tất cả"],
                ["lesson", "Bài kinh"],
                ["reflection", "Tự ghi"],
                ["guide", "Học 1:1"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilterType(val)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterType === val
                    ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                    : "text-[#5c5952] dark:text-[#a8a49c]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c]">
            Chưa có dòng ghi chép nào ở mục này. Hoàn thành một bài kinh hoặc viết vài dòng bên trên để bắt đầu quyển sổ của riêng bạn.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => {
              const typeLabel =
                entry.type === "lesson"
                  ? "Bài kinh"
                  : entry.type === "guide"
                  ? "Học 1:1"
                  : "Tự ghi";
              const linkedLesson = entry.suttaId
                ? SUTTA_LESSONS.find((s) => s.id === entry.suttaId)
                : undefined;

              return (
                <article
                  key={entry.id}
                  className="p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
                        <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                          {typeLabel}
                        </span>
                        {entry.refCode && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{entry.refCode}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatViTime(entry.date)}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                        {entry.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label="Xóa ghi chép"
                      className="p-2 rounded-lg text-[#868178] hover:text-[#8b4531] dark:hover:text-[#d88f7a] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {entry.type === "guide" ? (
                    <RichText
                      content={entry.content}
                      className="text-sm text-[#2b2926] dark:text-[#d6d1c9] font-serif"
                    />
                  ) : (
                    <p className="text-sm leading-relaxed text-[#2b2926] dark:text-[#d6d1c9] whitespace-pre-wrap">
                      {entry.content}
                    </p>
                  )}

                  {entry.application && (
                    <p className="text-sm text-[#1f4a3c] dark:text-[#89bda8] pt-2 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b]">
                      <strong className="font-medium">Thực hành hôm nay: </strong>
                      {entry.application}
                    </p>
                  )}

                  {linkedLesson && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(linkedLesson)}
                      className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Mở lại bài kinh {linkedLesson.refCode} →
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
