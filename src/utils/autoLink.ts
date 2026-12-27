import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { GlossaryTerm, SuttaLesson } from "../types/dharma";

function normalizeRefCode(code: string): string {
  return code
    .toLowerCase()
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Finds sutta lessons referenced by refCode (e.g. "MN 10", "Dhp 1-2") or full title
 * inside a piece of journal text.
 */
export function detectRelatedSuttas(
  text: string,
  excludeLessonId?: string,
  maxItems = 3
): SuttaLesson[] {
  const raw = text.trim();
  if (raw.length < 3) return [];
  const lower = normalizeRefCode(raw);
  const found: SuttaLesson[] = [];
  const seen = new Set<string>(excludeLessonId ? [excludeLessonId] : []);

  for (const lesson of SUTTA_LESSONS) {
    if (seen.has(lesson.id)) continue;
    const refNorm = normalizeRefCode(lesson.refCode);
    const refNoSpace = refNorm.replace(/\s+/g, "");
    const refRegex = new RegExp(
      `(?<![a-z0-9])(${escapeRegExp(refNorm)}|${escapeRegExp(refNoSpace)})(?![a-z0-9])`,
      "i"
    );
    const titleLower = lesson.title.toLowerCase().trim();
    const matchesRef = refNorm.length >= 3 && refRegex.test(lower);
    const matchesTitle = titleLower.length >= 8 && lower.includes(titleLower);

    if (matchesRef || matchesTitle) {
      seen.add(lesson.id);
      found.push(lesson);
      if (found.length >= maxItems) break;
    }
  }
  return found;
}

/**
 * Finds glossary terms mentioned inside journal text (for compact linked chips on rich notes).
 */
export function detectRelatedGlossaryTerms(
  text: string,
  maxItems = 5
): GlossaryTerm[] {
  const raw = text.trim();
  if (raw.length < 3) return [];
  const found: GlossaryTerm[] = [];
  const seen = new Set<string>();

  const sorted = [...GLOSSARY_TERMS]
    .map((term) => ({
      term,
      label: term.termVi.replace(/\s*\(.*?\)\s*/g, "").trim(),
    }))
    .filter((c) => c.label.length >= 3)
    .sort((a, b) => b.label.length - a.label.length);

  for (const { term, label } of sorted) {
    if (seen.has(term.id)) continue;
    const re = new RegExp(
      `(?<![\\p{L}\\p{N}])${escapeRegExp(label)}(?![\\p{L}\\p{N}])`,
      "iu"
    );
    if (re.test(raw)) {
      seen.add(term.id);
      found.push(term);
      if (found.length >= maxItems) break;
    }
  }
  return found;
}
