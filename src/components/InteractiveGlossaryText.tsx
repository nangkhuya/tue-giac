import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { GlossaryTerm } from "../types/dharma";

interface InteractiveGlossaryTextProps {
  text: string;
  termIds?: string[];
  className?: string;
}

interface TextSegment {
  text: string;
  term?: GlossaryTerm;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Highlights the first occurrence of key Buddhist terms inside a sentence/paragraph
 * with a gentle dotted underline. Clicking or tapping opens a calm inline definition card.
 */
export function InteractiveGlossaryText({
  text,
  termIds,
  className = "",
}: InteractiveGlossaryTextProps) {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);

  const segments = useMemo<TextSegment[]>(() => {
    const pool = termIds && termIds.length > 0
      ? GLOSSARY_TERMS.filter((t) => termIds.includes(t.id))
      : GLOSSARY_TERMS;

    // Build lookup candidates using clean base Vietnamese term (strip parenthetical explanations)
    const candidates = pool
      .map((term) => {
        const cleanVi = term.termVi.replace(/\s*\(.*?\)\s*/g, "").trim();
        return { term, label: cleanVi };
      })
      .filter((c) => c.label.length >= 3)
      .sort((a, b) => b.label.length - a.label.length);

    if (candidates.length === 0) return [{ text }];

    const pattern = new RegExp(
      `(?<![\\p{L}\\p{N}])(${candidates
        .map((c) => escapeRegExp(c.label))
        .join("|")})(?![\\p{L}\\p{N}])`,
      "giu"
    );

    const usedIds = new Set<string>();
    const result: TextSegment[] = [];
    let lastIndex = 0;

    for (const match of text.matchAll(pattern)) {
      const idx = match.index ?? 0;
      const matched = match[0];
      const found = candidates.find(
        (c) => c.label.toLowerCase() === matched.toLowerCase()
      );
      if (!found || usedIds.has(found.term.id)) continue;

      if (idx > lastIndex) {
        result.push({ text: text.slice(lastIndex, idx) });
      }
      result.push({ text: matched, term: found.term });
      usedIds.add(found.term.id);
      lastIndex = idx + matched.length;
    }

    if (lastIndex < text.length) {
      result.push({ text: text.slice(lastIndex) });
    }

    return result.length > 0 ? result : [{ text }];
  }, [text, termIds]);

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.term ? (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (window.getSelection()?.toString().trim()) return;
              setActiveTerm((prev) =>
                prev?.id === seg.term?.id ? null : seg.term ?? null
              );
            }}
            className="inline underline decoration-dotted decoration-[#8a6a33]/75 dark:decoration-[#c9a96e]/75 underline-offset-4 hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer font-inherit"
            title={`Chạm để xem nghĩa: ${seg.term.termVi}`}
          >
            {seg.text}
          </button>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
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
                <span className="ml-2 text-xs italic font-normal text-[#8a6a33] dark:text-[#c9a96e]">
                  Pāli: {activeTerm.pali}
                </span>
              )}
              {activeTerm.sanskrit && activeTerm.sanskrit !== activeTerm.pali && (
                <span className="ml-2 text-xs italic font-normal text-[#5c5952] dark:text-[#a8a49c]">
                  Skt: {activeTerm.sanskrit}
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
