import { useState } from "react";
import {
  Check,
  Highlighter,
  MessageSquareText,
  NotebookPen,
  Pencil,
  Quote,
  Trash2,
  X,
} from "lucide-react";
import { SUTTA_LESSONS } from "../data/suttas";
import { LessonMarginNote, SuttaLesson } from "../types/dharma";

interface MarginNotesSectionProps {
  lessonNotes: Record<string, LessonMarginNote>;
  searchQuery: string;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onSaveLessonNote?: (lessonId: string, note: LessonMarginNote) => void;
  onSaveAsQuote: (lesson: SuttaLesson, quoteText: string) => void;
  onPinLessonToNotebook: (lessonId: string) => void;
}

export function MarginNotesSection({
  lessonNotes,
  searchQuery,
  onOpenLesson,
  onSaveLessonNote,
  onSaveAsQuote,
  onPinLessonToNotebook,
}: MarginNotesSectionProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [savedQuoteKey, setSavedQuoteKey] = useState<string | null>(null);

  const q = searchQuery.trim().toLowerCase();

  const items = SUTTA_LESSONS.map((lesson) => {
    const raw = lessonNotes[lesson.id];
    const highlights = raw?.highlights?.filter((h) => h.trim().length > 0) || [];
    const noteEntries = Object.entries(raw?.notes || {}).filter(
      ([, txt]) => typeof txt === "string" && txt.trim().length > 0
    );
    return { lesson, raw, highlights, noteEntries };
  }).filter(({ lesson, highlights, noteEntries }) => {
    if (highlights.length === 0 && noteEntries.length === 0) return false;
    if (!q) return true;
    const matchMeta =
      lesson.title.toLowerCase().includes(q) ||
      lesson.refCode.toLowerCase().includes(q) ||
      lesson.themeName.toLowerCase().includes(q);
    if (matchMeta) return true;
    if (highlights.some((h) => h.toLowerCase().includes(q))) return true;
    return noteEntries.some(([, txt]) => txt.toLowerCase().includes(q));
  });

  const handleDeleteHighlight = (lessonId: string, highlightIdx: number) => {
    if (!onSaveLessonNote) return;
    const cur = lessonNotes[lessonId] || { highlights: [], notes: {} };
    onSaveLessonNote(lessonId, {
      highlights: cur.highlights.filter((_, idx) => idx !== highlightIdx),
      notes: cur.notes,
    });
  };

  const handleDeleteNote = (lessonId: string, noteKey: string) => {
    if (!onSaveLessonNote) return;
    const cur = lessonNotes[lessonId] || { highlights: [], notes: {} };
    const nextNotes = { ...cur.notes };
    delete nextNotes[noteKey];
    onSaveLessonNote(lessonId, {
      highlights: cur.highlights,
      notes: nextNotes,
    });
  };

  const handleSaveEditedNote = (lessonId: string, noteKey: string) => {
    if (!onSaveLessonNote) return;
    const trimmed = editDraft.trim();
    const cur = lessonNotes[lessonId] || { highlights: [], notes: {} };
    const nextNotes = { ...cur.notes };
    if (!trimmed) {
      delete nextNotes[noteKey];
    } else {
      nextNotes[noteKey] = trimmed.slice(0, 1200);
    }
    onSaveLessonNote(lessonId, {
      highlights: cur.highlights,
      notes: nextNotes,
    });
    setEditingKey(null);
    setEditDraft("");
  };

  const handleSaveHighlightAsQuote = (
    lesson: SuttaLesson,
    hl: string,
    key: string
  ) => {
    onSaveAsQuote(lesson, hl);
    setSavedQuoteKey(key);
    window.setTimeout(() => {
      setSavedQuoteKey((cur) => (cur === key ? null : cur));
    }, 2000);
  };

  if (items.length === 0) {
    return (
      <div className="py-12 px-4 text-center border border-dashed border-[#d8d1c5] dark:border-[#323833] rounded-xl text-sm text-[#5c5952] dark:text-[#a8a49c] space-y-1.5">
        <p>
          {q
            ? "Không tìm thấy tô sáng hoặc ghi chú lề nào khớp từ khóa."
            : "Chưa có câu tô sáng hay ghi chú lề nào trong bài kinh."}
        </p>
        {!q && (
          <p className="text-xs text-[#868178]">
            Khi đọc bài kinh, chọn đoạn văn hoặc bấm biểu tượng ghi chú ở lề đoạn
            để lưu lại tại đây.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map(({ lesson, highlights, noteEntries }) => (
        <article
          key={lesson.id}
          className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] pb-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5c5952] dark:text-[#9c9890]">
                <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
                  {lesson.refCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lesson.themeName}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {highlights.length} tô sáng · {noteEntries.length} ghi chú
                </span>
              </div>
              <h3 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                {lesson.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onPinLessonToNotebook(lesson.id)}
                title="Đưa bài kinh & ghi chú lề vào Tra cứu nội bộ"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e4dfd6] dark:border-[#343934] text-xs font-medium text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#242925] transition-colors cursor-pointer"
              >
                <NotebookPen className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span>Tra cứu</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenLesson(lesson)}
                className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Mở bài kinh →
              </button>
            </div>
          </div>

          {highlights.length > 0 && (
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8b2635] dark:text-[#e08995]">
                <Highlighter className="w-3.5 h-3.5" />
                <span>Câu đã tô sáng</span>
              </p>
              <ul className="space-y-2">
                {highlights.map((hl, idx) => {
                  const key = `${lesson.id}-hl-${idx}`;
                  const justSaved = savedQuoteKey === key;
                  return (
                    <li
                      key={key}
                      className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#faf8f4] dark:bg-[#161816] border border-[#e4dfd6]/80 dark:border-[#2a2f2b]"
                    >
                      <p className="text-sm font-serif italic leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
                        “{hl}”
                      </p>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveHighlightAsQuote(lesson, hl, key)
                          }
                          title="Lưu thành mục Trích dẫn trong Sổ tay"
                          aria-label="Lưu câu tô sáng thành trích dẫn"
                          className="p-1.5 rounded-md text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                        >
                          {justSaved ? (
                            <Check className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                          ) : (
                            <Quote className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {onSaveLessonNote && (
                          <button
                            type="button"
                            onClick={() => handleDeleteHighlight(lesson.id, idx)}
                            title="Xóa câu tô sáng"
                            aria-label="Xóa câu tô sáng"
                            className="p-1.5 rounded-md text-[#868178] hover:text-[#8b4531] dark:hover:text-[#d88f7a] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {noteEntries.length > 0 && (
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                <MessageSquareText className="w-3.5 h-3.5" />
                <span>Ghi chú lề cá nhân</span>
              </p>
              <ul className="space-y-2">
                {noteEntries.map(([noteKey, noteText]) => {
                  const fullKey = `${lesson.id}-n-${noteKey}`;
                  const isEditing = editingKey === fullKey;
                  const paraNum = Number(noteKey);
                  const paraLabel = Number.isFinite(paraNum)
                    ? `Đoạn ${paraNum + 1}`
                    : "Ghi chú";

                  return (
                    <li
                      key={fullKey}
                      className="p-3 rounded-lg bg-[#f4f7f5]/80 dark:bg-[#1a221e] border border-[#dce6df] dark:border-[#2c3a32] space-y-2"
                    >
                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            maxLength={1200}
                            rows={3}
                            aria-label="Sửa ghi chú lề"
                            className="w-full p-2.5 rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingKey(null);
                                setEditDraft("");
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                              <span>Hủy</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveEditedNote(lesson.id, noteKey)
                              }
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Lưu</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-0.5 min-w-0">
                            <span className="text-[11px] font-mono text-[#5c5952] dark:text-[#9c9890]">
                              {paraLabel}
                            </span>
                            <p className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] whitespace-pre-wrap leading-relaxed">
                              {noteText}
                            </p>
                          </div>
                          {onSaveLessonNote && (
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingKey(fullKey);
                                  setEditDraft(noteText);
                                }}
                                aria-label="Sửa ghi chú lề"
                                className="p-1.5 rounded-md text-[#868178] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] hover:bg-white dark:hover:bg-[#232724] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteNote(lesson.id, noteKey)
                                }
                                aria-label="Xóa ghi chú lề"
                                className="p-1.5 rounded-md text-[#868178] hover:text-[#8b4531] dark:hover:text-[#d88f7a] hover:bg-white dark:hover:bg-[#232724] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
