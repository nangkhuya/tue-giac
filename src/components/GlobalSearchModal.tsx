import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, FileText, Heart, Search, X } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { FAMILY_STORIES } from "../data/stories";
import { SUTTA_LESSONS } from "../data/suttas";
import { ActiveTab, JournalEntry, SuttaLesson } from "../types/dharma";

interface GlobalSearchModalProps {
  journalEntries: JournalEntry[];
  onClose: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export function GlobalSearchModal({
  journalEntries,
  onClose,
  onOpenLesson,
  onNavigate,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        suttas: SUTTA_LESSONS.slice(0, 4),
        terms: GLOSSARY_TERMS.slice(0, 3),
        stories: FAMILY_STORIES.slice(0, 2),
        notes: journalEntries.slice(0, 2),
      };
    }

    return {
      suttas: SUTTA_LESSONS.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.paliTitle.toLowerCase().includes(q) ||
          s.refCode.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.themeName.toLowerCase().includes(q)
      ).slice(0, 5),
      terms: GLOSSARY_TERMS.filter(
        (t) =>
          t.termVi.toLowerCase().includes(q) ||
          (t.pali || "").toLowerCase().includes(q) ||
          (t.hanViet || "").toLowerCase().includes(q) ||
          t.shortDef.toLowerCase().includes(q)
      ).slice(0, 4),
      stories: FAMILY_STORIES.filter(
        (st) =>
          st.title.toLowerCase().includes(q) ||
          st.themeName.toLowerCase().includes(q) ||
          st.lesson.toLowerCase().includes(q)
      ).slice(0, 3),
      notes: journalEntries
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            (n.tag || "").toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, journalEntries]);

  const totalMatches =
    results.suttas.length +
    results.terms.length +
    results.stories.length +
    results.notes.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm nhanh toàn ứng dụng"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#e4dfd6] dark:border-[#2a2f2b]">
          <Search className="w-4 h-4 text-[#868178] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kinh điển, mã kinh, thuật ngữ, chuyện kể, ghi chép..."
            className="flex-1 bg-transparent text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="p-1 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {totalMatches === 0 ? (
            <p className="text-center text-sm text-[#5c5952] dark:text-[#a8a49c] py-8">
              Chưa tìm thấy mục nào khớp “{query}”.
            </p>
          ) : (
            <>
              {results.suttas.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-[#8a6a33] dark:text-[#c9a96e] px-2">
                    Bài kinh ({results.suttas.length})
                  </p>
                  {results.suttas.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onOpenLesson(s);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <BookOpen className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                        <span className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {s.title}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#5c5952] dark:text-[#9c9890] shrink-0">
                        {s.refCode}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.terms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-[#8a6a33] dark:text-[#c9a96e] px-2">
                    Thuật ngữ ({results.terms.length})
                  </p>
                  {results.terms.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onNavigate("glossary");
                        onClose();
                      }}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1]">
                        {t.termVi}{" "}
                        {t.pali && (
                          <span className="text-xs italic font-normal text-[#5c5952] dark:text-[#9c9890]">
                            ({t.pali})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] truncate">
                        {t.shortDef}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {results.stories.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-[#8a6a33] dark:text-[#c9a96e] px-2">
                    Chuyện kể 8+ ({results.stories.length})
                  </p>
                  {results.stories.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        onNavigate("library");
                        onClose();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#8a6a33] shrink-0" />
                      <span className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                        {st.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.notes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.1em] font-semibold text-[#8a6a33] dark:text-[#c9a96e] px-2">
                    Ghi chép trong Sổ tay ({results.notes.length})
                  </p>
                  {results.notes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onNavigate("journal");
                        onClose();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#5c5952] shrink-0" />
                      <span className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                        {n.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-5 py-2.5 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex items-center justify-between text-[11px] text-[#868178]">
          <span>Nhấn Esc để đóng</span>
          <span className="font-mono">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
