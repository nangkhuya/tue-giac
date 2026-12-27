import { useMemo, useState } from "react";
import { NotebookPen, X } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { GlossaryTerm } from "../types/dharma";
import { formatViTime } from "../utils/storage";

export interface SavedPassageNote {
  id: string;
  snippet: string;
  title: string;
  note?: string;
  date: string;
}

interface InteractiveGlossaryTextProps {
  text: string;
  termIds?: string[];
  savedNotes?: SavedPassageNote[];
  onOpenJournal?: () => void;
  plainOnly?: boolean;
  className?: string;
}

interface TextSegment {
  text: string;
  term?: GlossaryTerm;
  savedNote?: SavedPassageNote;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildMatchedRanges(
  text: string,
  termIds: string[] | undefined,
  savedNotes: SavedPassageNote[],
  plainOnly: boolean
): TextSegment[] {
  interface CandidateMatch {
    start: number;
    end: number;
    priority: number; // 2 = saved user note, 1 = glossary term
    term?: GlossaryTerm;
    savedNote?: SavedPassageNote;
  }

  const matches: CandidateMatch[] = [];

  // 1) User-saved passages (subtle dotted underline) — highest priority
  const lowerText = text.toLowerCase();
  for (const item of savedNotes) {
    const snippet = item.snippet.trim();
    if (snippet.length < 2) continue;
    const idx = lowerText.indexOf(snippet.toLowerCase());
    if (idx !== -1) {
      matches.push({
        start: idx,
        end: idx + snippet.length,
        priority: 2,
        savedNote: item,
      });
    }
  }

  // 2) Built-in glossary terms (first occurrence per term)
  if (!plainOnly) {
    const pool =
      termIds && termIds.length > 0
        ? GLOSSARY_TERMS.filter((t) => termIds.includes(t.id))
        : GLOSSARY_TERMS;

    const candidates = pool
      .map((term) => {
        const cleanVi = term.termVi.replace(/\s*\(.*?\)\s*/g, "").trim();
        return { term, label: cleanVi };
      })
      .filter((c) => c.label.length >= 3)
      .sort((a, b) => b.label.length - a.label.length);

    if (candidates.length > 0) {
      const pattern = new RegExp(
        `(?<![\\p{L}\\p{N}])(${candidates
          .map((c) => escapeRegExp(c.label))
          .join("|")})(?![\\p{L}\\p{N}])`,
        "giu"
      );

      const usedIds = new Set<string>();
      for (const match of text.matchAll(pattern)) {
        const idx = match.index ?? 0;
        const matched = match[0];
        const found = candidates.find(
          (c) => c.label.toLowerCase() === matched.toLowerCase()
        );
        if (!found || usedIds.has(found.term.id)) continue;
        matches.push({
          start: idx,
          end: idx + matched.length,
          priority: 1,
          term: found.term,
        });
        usedIds.add(found.term.id);
      }
    }
  }

  if (matches.length === 0) return [{ text }];

  // Sort by priority desc, then longer span first, then start index asc
  matches.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.end - b.start !== a.end - a.start) return b.end - b.start - (a.end - a.start);
    return a.start - b.start;
  });

  // Resolve non-overlapping spans
  const accepted: CandidateMatch[] = [];
  for (const m of matches) {
    const overlaps = accepted.some((k) => m.start < k.end && m.end > k.start);
    if (!overlaps) accepted.push(m);
  }
  accepted.sort((a, b) => a.start - b.start);

  const result: TextSegment[] = [];
  let cursor = 0;
  for (const seg of accepted) {
    if (seg.start > cursor) {
      result.push({ text: text.slice(cursor, seg.start) });
    }
    result.push({
      text: text.slice(seg.start, seg.end),
      term: seg.term,
      savedNote: seg.savedNote,
    });
    cursor = seg.end;
  }
  if (cursor < text.length) {
    result.push({ text: text.slice(cursor) });
  }
  return result;
}

/**
 * Highlights key Buddhist terms AND user-saved text-selection notes inside text
 * with crisp dotted underlines. Tapping either opens a calm inline card.
 */
export function InteractiveGlossaryText({
  text,
  termIds,
  savedNotes = [],
  onOpenJournal,
  plainOnly = false,
  className = "",
}: InteractiveGlossaryTextProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const [activeSavedNote, setActiveSavedNote] = useState<SavedPassageNote | null>(
    null
  );

  const segments = useMemo<TextSegment[]>(
    () => buildMatchedRanges(text, termIds, savedNotes, plainOnly),
    [text, termIds, savedNotes, plainOnly]
  );

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.savedNote ? (
          <span
            key={idx}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              if (window.getSelection()?.toString().trim()) return;
              setActiveTerm(null);
              setActiveSavedNote((prev) =>
                prev?.id === seg.savedNote?.id ? null : seg.savedNote ?? null
              );
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setActiveTerm(null);
                setActiveSavedNote((prev) =>
                  prev?.id === seg.savedNote?.id ? null : seg.savedNote ?? null
                );
              }
            }}
            className="inline underline decoration-solid decoration-[#8b2635]/55 dark:decoration-[#e08995]/65 decoration-[1.5px] underline-offset-[5px] bg-[#8b2635]/[0.045] dark:bg-[#e08995]/[0.09] hover:bg-[#8b2635]/[0.11] dark:hover:bg-[#e08995]/[0.16] hover:decoration-[#8b2635] dark:hover:decoration-[#e08995] transition-colors cursor-pointer font-inherit focus-visible:outline-1 focus-visible:outline-[#8b2635] focus-visible:outline-offset-2 rounded-[2px]"
            title={
              seg.savedNote.note
                ? `Ghi chú cá nhân: ${seg.savedNote.note}`
                : "Đã lưu vào Sổ tay · chạm để xem"
            }
          >
            {seg.text}
          </span>
        ) : seg.term ? (
          <span
            key={idx}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              if (window.getSelection()?.toString().trim()) return;
              setActiveSavedNote(null);
              setActiveTerm((prev) =>
                prev?.id === seg.term?.id ? null : seg.term ?? null
              );
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                setActiveSavedNote(null);
                setActiveTerm((prev) =>
                  prev?.id === seg.term?.id ? null : seg.term ?? null
                );
              }
            }}
            className="inline underline decoration-dotted decoration-[#8a6a33]/65 dark:decoration-[#c9a96e]/70 underline-offset-[5px] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer font-inherit focus-visible:outline-1 focus-visible:outline-[#8a6a33] focus-visible:outline-offset-2 rounded-[2px]"
            title={`Chạm để xem nghĩa: ${seg.term.termVi}`}
          >
            {seg.text}
          </span>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}

      {activeSavedNote && (
        <span
          role="dialog"
          aria-label="Ghi chú cá nhân đã lưu"
          onClick={(e) => e.stopPropagation()}
          className="block my-3 p-3.5 rounded-xl bg-[#faf3f4] dark:bg-[#261d1f] border border-[#e3cdd0] dark:border-[#4b3136] text-left font-sans text-sm space-y-1.5 not-italic"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b2635] dark:text-[#e07b87]">
              <NotebookPen className="w-3.5 h-3.5 shrink-0" />
              <span>Ghi chú cá nhân</span>
              <span className="text-[#868178] font-normal tabular-nums">
                · {formatViTime(activeSavedNote.date)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveSavedNote(null)}
              aria-label="Đóng ghi chú"
              className="p-0.5 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block text-[13px] leading-relaxed text-[#2b2926] dark:text-[#e6dfd8] whitespace-pre-wrap">
            {activeSavedNote.note || "Bạn đã đánh dấu đoạn này vào Sổ tay."}
          </span>
          {onOpenJournal && (
            <button
              type="button"
              onClick={() => {
                setActiveSavedNote(null);
                onOpenJournal();
              }}
              className="inline-flex items-center text-xs font-medium text-[#8b2635] dark:text-[#e07b87] hover:underline underline-offset-4 cursor-pointer pt-0.5"
            >
              Mở trong Sổ tay →
            </button>
          )}
        </span>
      )}

      {activeTerm && (
        <span
          role="dialog"
          aria-label={`Giải nghĩa thuật ngữ ${activeTerm.termVi}`}
          onClick={(e) => e.stopPropagation()}
          className="block my-3 p-4 rounded-xl bg-[#f8f3e3] dark:bg-[#242018] border border-[#e4dfd6] dark:border-[#3c3424] text-left font-sans text-sm space-y-1.5 not-italic"
        >
          <span className="flex items-start justify-between gap-2">
            <span className="font-serif font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {activeTerm.termVi}
              {activeTerm.pali && (
                <span
                  title="Pāli"
                  className="ml-2 text-xs italic font-normal text-[#8a6a33] dark:text-[#c9a96e]"
                >
                  P: {activeTerm.pali}
                </span>
              )}
              {activeTerm.sanskrit && activeTerm.sanskrit !== activeTerm.pali && (
                <span
                  title="Sanskrit (Phạn)"
                  className="ml-2 text-xs italic font-normal text-[#5c5952] dark:text-[#a8a49c]"
                >
                  S: {activeTerm.sanskrit}
                </span>
              )}
              {activeTerm.hanViet && (
                <span
                  title="Hán"
                  className="ml-2 text-xs font-normal text-[#1e1d1a] dark:text-[#ece8e1]"
                >
                  H: {activeTerm.hanViet}
                </span>
              )}
              {activeTerm.english && (
                <span
                  title="English"
                  className="ml-2 text-xs font-normal text-[#45423c] dark:text-[#c7c2b8]"
                >
                  E: {activeTerm.english}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => setActiveTerm(null)}
              aria-label="Đóng giải nghĩa"
              className="p-0.5 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block text-[13px] leading-relaxed text-[#2b2926] dark:text-[#d6d1c9]">
            {activeTerm.shortDef}
          </span>
          <span className="block text-xs text-[#5c5952] dark:text-[#a8a49c] italic">
            Ví dụ gần gũi: {activeTerm.dailyExample}
          </span>
        </span>
      )}
    </span>
  );
}
