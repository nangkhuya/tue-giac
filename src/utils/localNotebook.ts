import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import {
  GlossaryTerm,
  JournalEntry,
  LessonMarginNote,
  SuttaLesson,
} from "../types/dharma";

export type LocalNotebookAction =
  | "ask"
  | "summary"
  | "guide"
  | "practice"
  | "connections";

export type LocalSourceKind = "journal" | "lesson" | "custom";

export interface LocalNotebookSource {
  id: string;
  tag: string; // "S1", "S2"...
  kind: LocalSourceKind;
  title: string;
  ref?: string;
  lesson?: SuttaLesson;
  marginNote?: LessonMarginNote;
  journal?: JournalEntry;
  customContent?: string;
}

export type LocalRelevance = "direct" | "partial" | "none";

export interface LocalNotebookResult {
  answer: string;
  followUps: string[];
  citationsUsed: string[];
  action: LocalNotebookAction;
  suggestedLessonIds?: string[];
  relevance?: LocalRelevance;
  relevanceNote?: string;
}

interface TextSegment {
  sourceTag: string;
  sourceTitle: string;
  sourceKind: LocalSourceKind;
  sectionLabel: string;
  text: string;
  normText: string;
  lowerText: string;
  tokens: string[];
  tokenSet: Set<string>;
  bigrams: Set<string>;
  isPracticeHint: boolean;
  isMisconception: boolean;
  isTakeaway: boolean;
  position: number;
}

const VI_STOPWORDS = new Set([
  "la", "cua", "va", "cac", "mot", "trong", "cho", "voi", "khi", "da", "khong",
  "nay", "do", "nhu", "nhung", "nguoi", "toi", "minh", "ban", "duoc", "thi",
  "ma", "cung", "rat", "hay", "hoac", "nhieu", "hon", "lam", "de", "neu", "vi",
  "tu", "den", "tren", "duoi", "ra", "vao", "lai", "co", "se", "dang", "roi",
  "deu", "chi", "nhung", "ve", "the", "nao", "gi", "sao", "o", "tai", "bang",
  "sau", "truoc", "nen", "can", "con", "moi", "tuy", "chang", "bi", "theo",
  "nay", "ay", "kia", "day", "viec", "dieu", "cach", "chinh", "ca", "tu", "luon",
  "rat", "qua", "lam", "nhu", "vay", "the", "nua", "chua", "khac", "rieng",
  "cung", "tung", "moi", "luc", "noi", "nhat", "nhung", "phai", "se", "ta",
  "chung", "ho", "no", "cau", "bai", "phan", "muc", "trong", "ngoai", "giua",
  "theo", "tren", "duoi", "biet", "thay", "nghi", "noi", "du", "nha", "nhe",
  "em", "anh", "chi", "con", "oi", "a", "u", "da",
]);

const PRACTICE_CUES = [
  "thu ", "dung ", "tho ", "hit ", "lang nghe", "quan sat", "ghi lai", "ghi nho",
  "buong", "tap ", "nhin lai", "kiem tra", "nhac minh", "tu nhac", "giu ",
  "chia se", "hoi minh", "tu hoi", "thuc tap", "ap dung", "moi ngay", "moi khi",
  "buoc nho", "5 phut", "3 giay", "chut ", "truoc khi noi", "sau do", "ngay hom nay",
  "tam dung", "quay ve", "nhan dien", "goi ten", "tha long", "tranh ",
];

export function normalizeVi(input: string): string {
  return input
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const VI_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

// Accent-preserving stopwords strictly for Vietnamese questions & segments.
// Keeps semantically crucial words such as "chớ", "đừng", "ý", "tâm", "khổ", "lạc", "thiện", "ác".
const VI_STOPWORDS_EXACT = new Set([
  "là", "của", "và", "các", "một", "trong", "cho", "với", "khi", "đã", "không",
  "này", "đó", "như", "nhưng", "người", "tôi", "mình", "bạn", "được", "thì",
  "mà", "cũng", "rất", "hay", "hoặc", "nhiều", "hơn", "làm", "để", "nếu", "vì",
  "từ", "đến", "trên", "dưới", "ra", "vào", "lại", "có", "sẽ", "đang", "rồi",
  "đều", "chỉ", "những", "về", "thế", "nào", "gì", "sao", "ở", "tại", "bằng",
  "sau", "trước", "nên", "cần", "còn", "mọi", "tuy", "chẳng", "bị", "theo",
  "ấy", "kia", "đây", "việc", "điều", "cách", "chính", "cả", "tự", "luôn",
  "quá", "lắm", "vậy", "nữa", "chưa", "khác", "riêng", "từng", "mỗi", "lúc",
  "nơi", "nhất", "phải", "ta", "chúng", "họ", "nó", "câu", "bài", "phần",
  "mục", "ngoài", "giữa", "biết", "thấy", "nghĩ", "nói", "đủ", "nha", "nhé",
  "em", "anh", "chị", "con", "ơi", "à", "ừ", "dạ", "hãy", "về", "bởi", "nào",
  "nó", "đây", "đấy", "rằng", "được", "mang", "lại", "như", "thật", "sự",
]);

const QUERY_META_PHRASES = [
  "liệt kê",
  "kể tên",
  "kể ra",
  "nêu ra",
  "cho biết",
  "cho tôi biết",
  "cho mình biết",
  "tóm tắt",
  "giải thích",
  "nghĩa là gì",
  "là gì",
  "như thế nào",
  "thế nào",
  "ra sao",
  "có những",
  "gồm những",
  "trong nguồn",
  "nguồn đang chọn",
  "bài kinh này",
  "ở trên",
  "giúp tôi",
  "giúp mình",
];

function hasViDiacritics(input: string): boolean {
  return VI_DIACRITIC_RE.test(input);
}

function cleanExactText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFC")
    .replace(/[“”"'`.,!?;:()\[\]{}…—–•*/\\|<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizeViExact(input: string): string[] {
  const cleaned = cleanExactText(input);
  if (!cleaned) return [];
  return cleaned
    .split(" ")
    .filter((tok) => tok.length >= 1 && !VI_STOPWORDS_EXACT.has(tok) && (tok.length >= 2 || tok === "ý" || tok === "ỷ"));
}

function tokenizeVi(norm: string): string[] {
  if (!norm) return [];
  return norm
    .split(" ")
    .filter((tok) => tok.length >= 2 && !VI_STOPWORDS.has(tok));
}

function buildBigrams(tokens: string[]): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < tokens.length - 1; i++) {
    set.add(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return set;
}

function buildWordSet(text: string): Set<string> {
  const cleaned = cleanExactText(text);
  if (!cleaned) return new Set();
  return new Set(cleaned.split(" ").filter(Boolean));
}

function containsExactWholePhrase(paddedExactText: string, phrase: string): boolean {
  const cleaned = cleanExactText(phrase);
  if (!cleaned || cleaned.length < 2) return false;
  return paddedExactText.includes(` ${cleaned} `);
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?])\s+|\n+|;\s+/)
    .map((s) => s.replace(/^[-•*\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 16);
}

function cleanTermLabel(termVi: string): string {
  return termVi.replace(/\s*\([^)]*\)/g, "").trim();
}

function containsWholePhrase(paddedNormText: string, phrase: string): boolean {
  const normPhrase = normalizeVi(phrase);
  if (!normPhrase || normPhrase.length < 3) return false;
  return paddedNormText.includes(` ${normPhrase} `);
}

function clip(text: string, maxLen = 260): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function buildSegments(sources: LocalNotebookSource[]): TextSegment[] {
  const segments: TextSegment[] = [];

  const push = (
    source: LocalNotebookSource,
    sectionLabel: string,
    rawText: string,
    opts?: {
      isPracticeHint?: boolean;
      isMisconception?: boolean;
      isTakeaway?: boolean;
      position?: number;
    }
  ) => {
    const clean = rawText.replace(/\s+/g, " ").trim();
    if (clean.length < 14) return;
    const normText = normalizeVi(clean);
    const tokens = tokenizeVi(normText);
    const padded = ` ${normText} `;
    const hasPracticeCue =
      opts?.isPracticeHint ||
      PRACTICE_CUES.some((cue) => padded.includes(cue));

    segments.push({
      sourceTag: source.tag,
      sourceTitle: source.title,
      sourceKind: source.kind,
      sectionLabel,
      text: clean,
      normText,
      lowerText: clean.toLowerCase(),
      tokens,
      tokenSet: new Set(tokens),
      bigrams: buildBigrams(tokens),
      isPracticeHint: Boolean(hasPracticeCue),
      isMisconception: Boolean(opts?.isMisconception),
      isTakeaway: Boolean(opts?.isTakeaway),
      position: opts?.position ?? 0,
    });
  };

  for (const src of sources) {
    if (src.kind === "lesson" && src.lesson) {
      const l = src.lesson;
      push(src, "Tóm tắt", l.summary, { isTakeaway: true, position: 0 });
      l.keyTakeaways.forEach((k, idx) =>
        push(src, "Ý rút ra", k, { isTakeaway: true, position: idx + 1 })
      );
      if (l.excerptVi) {
        splitSentences(l.excerptVi).forEach((s, idx) =>
          push(src, l.excerptLabel || "Đoạn kinh", s, { position: idx + 2 })
        );
      }
      l.teacherExplanation.forEach((p, idx) =>
        splitSentences(p).forEach((s, j) =>
          push(src, "Giải thích", s, { position: idx * 3 + j + 2 })
        )
      );
      l.misconceptions.forEach((m, idx) => {
        push(
          src,
          "Dễ hiểu nhầm",
          `Nhầm lẫn: ${m.wrongThought} → Hiểu đúng: ${m.rightUnderstanding}`,
          { isMisconception: true, position: idx }
        );
      });
      l.dailyPractice.steps.forEach((step, idx) =>
        push(src, `Thực tập (${l.dailyPractice.title})`, step, {
          isPracticeHint: true,
          position: idx,
        })
      );
      if (src.marginNote) {
        src.marginNote.highlights.forEach((hl, idx) =>
          push(src, "Tô sáng cá nhân", hl, { isTakeaway: true, position: idx })
        );
        Object.values(src.marginNote.notes).forEach((noteText, idx) => {
          if (noteText?.trim()) {
            push(src, "Ghi chú lề cá nhân", noteText, { position: idx });
          }
        });
      }
    } else if (src.kind === "journal" && src.journal) {
      const e = src.journal;
      splitSentences(e.content).forEach((s, idx) =>
        push(src, "Ghi chép", s, { position: idx })
      );
      if (e.application?.trim()) {
        push(src, "Ứng dụng", e.application, {
          isPracticeHint: true,
          position: 0,
        });
      }
    } else if (src.kind === "custom" && src.customContent) {
      splitSentences(src.customContent).forEach((s, idx) =>
        push(src, "Văn bản", s, { position: idx })
      );
    }
  }

  return segments;
}

interface MatchedTermInfo {
  term: GlossaryTerm;
  sourceTags: string[];
  score: number;
}

function detectGlossaryTerms(
  sources: LocalNotebookSource[]
): MatchedTermInfo[] {
  const byId = new Map<string, MatchedTermInfo>();

  for (const src of sources) {
    const lessonTermIds = new Set(src.lesson?.termIds || []);
    const fullText = [
      src.title,
      src.lesson?.summary || "",
      src.lesson?.excerptVi || "",
      src.lesson?.teacherExplanation.join(" ") || "",
      src.lesson?.keyTakeaways.join(" ") || "",
      src.journal?.content || "",
      src.journal?.application || "",
      src.journal?.tag || "",
      src.customContent || "",
    ].join(" ");
    const paddedNorm = ` ${normalizeVi(fullText)} `;

    for (const term of GLOSSARY_TERMS) {
      const label = cleanTermLabel(term.termVi);
      const explicitLink = lessonTermIds.has(term.id);
      const viMatch = containsWholePhrase(paddedNorm, label);
      const paliMatch = term.pali ? containsWholePhrase(paddedNorm, term.pali) : false;
      const sktMatch = term.sanskrit
        ? containsWholePhrase(paddedNorm, term.sanskrit)
        : false;

      if (explicitLink || viMatch || paliMatch || sktMatch) {
        const existing = byId.get(term.id);
        const weight = (explicitLink ? 3 : 0) + (viMatch ? 2 : 0) + (paliMatch || sktMatch ? 1 : 0);
        if (existing) {
          if (!existing.sourceTags.includes(src.tag)) {
            existing.sourceTags.push(src.tag);
          }
          existing.score += weight;
        } else {
          byId.set(term.id, {
            term,
            sourceTags: [src.tag],
            score: weight,
          });
        }
      }
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    if (b.sourceTags.length !== a.sourceTags.length) {
      return b.sourceTags.length - a.sourceTags.length;
    }
    return b.score - a.score;
  });
}

function getSourceTokenBag(src: LocalNotebookSource): {
  tokens: Set<string>;
  bigrams: Set<string>;
} {
  const combined = [
    src.title,
    src.lesson?.summary || "",
    src.lesson?.keyTakeaways.join(" ") || "",
    src.lesson?.excerptVi || "",
    src.lesson?.teacherExplanation.join(" ") || "",
    src.journal?.content || "",
    src.journal?.application || "",
    src.journal?.tag || "",
    src.customContent || "",
  ].join(" ");
  const tokens = tokenizeVi(normalizeVi(combined));
  return {
    tokens: new Set(tokens),
    bigrams: buildBigrams(tokens),
  };
}

function computeTopSourceSentences(
  segments: TextSegment[],
  sourceTag: string,
  limit = 2
): TextSegment[] {
  const candidates = segments.filter((s) => s.sourceTag === sourceTag);
  if (candidates.length <= limit) return candidates;

  // Term frequency across this source for lightweight extractive salience
  const tf = new Map<string, number>();
  for (const seg of candidates) {
    for (const tok of seg.tokenSet) {
      tf.set(tok, (tf.get(tok) || 0) + 1);
    }
  }

  const scored = candidates.map((seg) => {
    let score = 0;
    for (const tok of seg.tokenSet) {
      score += tf.get(tok) || 1;
    }
    if (seg.tokenSet.size > 0) score /= Math.sqrt(seg.tokenSet.size);
    if (seg.isTakeaway) score += 4;
    if (seg.position === 0) score += 2.2;
    if (seg.isPracticeHint) score += 1;
    if (seg.text.length >= 40 && seg.text.length <= 220) score += 1.2;
    return { seg, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const picked: TextSegment[] = [];
  for (const item of scored) {
    if (picked.length >= limit) break;
    const isDup = picked.some((p) => {
      let overlap = 0;
      item.seg.tokenSet.forEach((t) => {
        if (p.tokenSet.has(t)) overlap++;
      });
      return overlap / Math.max(1, Math.min(p.tokenSet.size, item.seg.tokenSet.size)) > 0.72;
    });
    if (!isDup) picked.push(item.seg);
  }
  return picked;
}

function buildFollowUps(
  sources: LocalNotebookSource[],
  matchedTerms: MatchedTermInfo[],
  action: LocalNotebookAction
): string[] {
  const list: string[] = [];
  const topTerm = matchedTerms[0]?.term;
  const secondTerm = matchedTerms[1]?.term;

  if (topTerm) {
    list.push(`Nguồn đang chọn nói gì về “${cleanTermLabel(topTerm.termVi)}”?`);
  }
  if (action !== "practice") {
    list.push("Có gợi ý thực tập nào trong các nguồn này?");
  } else {
    list.push("Có điểm dễ hiểu nhầm nào cần tránh không?");
  }
  if (secondTerm && list.length < 2) {
    list.push(`Giải thích rõ thêm về “${cleanTermLabel(secondTerm.termVi)}”?`);
  }
  if (sources.length >= 2 && action !== "connections" && list.length < 2) {
    list.push("Điểm chung giữa các nguồn đang chọn là gì?");
  }
  return list.slice(0, 2);
}

function findRelatedUnselectedLessons(
  sources: LocalNotebookSource[],
  matchedTerms: MatchedTermInfo[],
  limit = 2
): SuttaLesson[] {
  const selectedLessonIds = new Set(
    sources
      .map((s) => s.lesson?.id || s.journal?.suttaId)
      .filter((id): id is string => Boolean(id))
  );
  const termIds = new Set(matchedTerms.slice(0, 8).map((m) => m.term.id));
  const combinedTokens = new Set<string>();
  sources.forEach((src) => {
    const bag = getSourceTokenBag(src);
    bag.tokens.forEach((t) => combinedTokens.add(t));
  });

  const scored = SUTTA_LESSONS.filter((l) => !selectedLessonIds.has(l.id)).map(
    (lesson) => {
      let score = 0;
      lesson.termIds.forEach((tid) => {
        if (termIds.has(tid)) score += 4;
      });
      const lessonTokens = tokenizeVi(
        normalizeVi(`${lesson.title} ${lesson.summary} ${lesson.themeName}`)
      );
      for (const tok of new Set(lessonTokens)) {
        if (combinedTokens.has(tok)) score += 0.4;
      }
      return { lesson, score };
    }
  );

  return scored
    .filter((item) => item.score >= 3.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.lesson);
}

function sortCitations(tags: Set<string>): string[] {
  return Array.from(tags).sort(
    (a, b) => Number(a.slice(1)) - Number(b.slice(1))
  );
}

function buildSummary(
  sources: LocalNotebookSource[],
  segments: TextSegment[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const lines: string[] = [
    `### Tóm tắt ${sources.length} nguồn đang chọn`,
  ];

  for (const src of sources) {
    citations.add(src.tag);
    lines.push(`\n**${src.title}** [${src.tag}]`);
    if (src.kind === "lesson" && src.lesson) {
      lines.push(`- ${clip(src.lesson.summary, 240)} [${src.tag}]`);
      src.lesson.keyTakeaways.slice(0, 2).forEach((k) => {
        lines.push(`- ${clip(k, 220)} [${src.tag}]`);
      });
    } else {
      const picked = computeTopSourceSentences(segments, src.tag, 2);
      if (picked.length > 0) {
        picked.forEach((p) => {
          lines.push(`- ${clip(p.text, 230)} [${src.tag}]`);
        });
      } else {
        const raw = src.journal?.content || src.customContent || "";
        if (raw.trim()) lines.push(`- ${clip(raw, 230)} [${src.tag}]`);
      }
    }
  }

  if (matchedTerms.length > 0) {
    lines.push("\n### Khái niệm nổi bật trong nguồn");
    matchedTerms.slice(0, 5).forEach((m) => {
      const tagsStr = m.sourceTags.map((t) => `[${t}]`).join(" ");
      m.sourceTags.forEach((t) => citations.add(t));
      lines.push(
        `- **${cleanTermLabel(m.term.termVi)}**: ${clip(m.term.shortDef, 150)} ${tagsStr}`
      );
    });
  }

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "summary"),
    citationsUsed: sortCitations(citations),
    action: "summary",
  };
}

function buildStudyGuide(
  sources: LocalNotebookSource[],
  segments: TextSegment[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const lines: string[] = ["### 1. Ý cốt lõi cần nắm"];

  for (const src of sources) {
    const picked =
      src.kind === "lesson" && src.lesson && src.lesson.keyTakeaways.length > 0
        ? src.lesson.keyTakeaways.slice(0, 2)
        : computeTopSourceSentences(segments, src.tag, 2).map((s) => s.text);
    picked.forEach((item) => {
      citations.add(src.tag);
      lines.push(`- ${clip(item, 220)} [${src.tag}]`);
    });
  }

  if (matchedTerms.length > 0) {
    lines.push("\n### 2. Thuật ngữ liên quan trong nguồn");
    matchedTerms.slice(0, 5).forEach((m) => {
      const tagsStr = m.sourceTags.map((t) => `[${t}]`).join(" ");
      m.sourceTags.forEach((t) => citations.add(t));
      const paliPart = m.term.pali ? ` *(${m.term.pali})*` : "";
      lines.push(
        `- **${cleanTermLabel(m.term.termVi)}**${paliPart}: ${clip(m.term.shortDef, 160)} ${tagsStr}`
      );
    });
  }

  // Misconceptions from lessons (and glossary terms linked in sources)
  const miscLines: string[] = [];
  for (const src of sources) {
    if (src.lesson?.misconceptions.length) {
      src.lesson.misconceptions.slice(0, 2).forEach((m) => {
        citations.add(src.tag);
        miscLines.push(
          `- *Dễ hiểu nhầm:* ${clip(m.wrongThought, 130)} → **Hiểu đúng:** ${clip(m.rightUnderstanding, 170)} [${src.tag}]`
        );
      });
    }
  }
  if (miscLines.length === 0 && matchedTerms.length > 0) {
    matchedTerms.slice(0, 2).forEach((m) => {
      if (m.term.commonMisconception) {
        const tagsStr = m.sourceTags.map((t) => `[${t}]`).join(" ");
        miscLines.push(
          `- **${cleanTermLabel(m.term.termVi)}:** ${clip(m.term.commonMisconception, 180)} ${tagsStr}`
        );
      }
    });
  }

  if (miscLines.length > 0) {
    lines.push("\n### 3. Điểm dễ hiểu nhầm cần tránh");
    lines.push(...miscLines.slice(0, 4));
  }

  lines.push("\n### 4. Câu hỏi tự ngẫm để ôn lại");
  const prompts: string[] = [];
  for (const src of sources) {
    if (src.lesson?.dailyPractice.reflectionPrompt) {
      citations.add(src.tag);
      prompts.push(
        `${src.lesson.dailyPractice.reflectionPrompt} [${src.tag}]`
      );
    }
  }
  if (prompts.length < 3 && matchedTerms.length > 0) {
    const t0 = cleanTermLabel(matchedTerms[0].term.termVi);
    prompts.push(
      `Hôm nay có khoảnh khắc nào mình nhận thấy “${t0}” xuất hiện trong suy nghĩ hay lời nói không?`
    );
  }
  if (prompts.length < 3) {
    prompts.push(
      "Một ý nào trong các nguồn đang chọn chạm tới trải nghiệm gần đây của mình nhất?"
    );
  }
  prompts.slice(0, 3).forEach((p, idx) => lines.push(`${idx + 1}. ${p}`));

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "guide"),
    citationsUsed: sortCitations(citations),
    action: "guide",
  };
}

function buildPracticeSteps(
  sources: LocalNotebookSource[],
  segments: TextSegment[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const lines: string[] = ["### Gợi ý thực tập rút ra từ nguồn đang chọn"];
  let stepCount = 0;

  for (const src of sources) {
    if (src.kind === "lesson" && src.lesson) {
      const dp = src.lesson.dailyPractice;
      citations.add(src.tag);
      lines.push(`\n**${dp.title}** *(${dp.duration})* [${src.tag}]`);
      dp.steps.forEach((step) => {
        stepCount++;
        lines.push(`${stepCount}. ${clip(step, 220)} [${src.tag}]`);
      });
    } else if (src.kind === "journal" && src.journal?.application?.trim()) {
      citations.add(src.tag);
      stepCount++;
      lines.push(
        `- **Bước bạn đã ghi** trong *${src.title}*: ${clip(src.journal.application, 220)} [${src.tag}]`
      );
    }
  }

  // Pull practice-cued sentences from journal/custom notes
  const extraHints = segments.filter(
    (s) => s.sourceKind !== "lesson" && s.isPracticeHint && s.sectionLabel !== "Ứng dụng"
  );
  if (extraHints.length > 0) {
    lines.push("\n**Ý thực hành trong ghi chép / văn bản tự dán:**");
    extraHints.slice(0, 4).forEach((seg) => {
      citations.add(seg.sourceTag);
      stepCount++;
      lines.push(`- ${clip(seg.text, 220)} [${seg.sourceTag}]`);
    });
  }

  if (stepCount === 0) {
    if (matchedTerms.length > 0) {
      lines.push(
        "\nTrong các nguồn đang chọn chưa ghi sẵn bước thực hành cụ thể. Dưới đây là ví dụ gần gũi từ Từ điển nội bộ cho khái niệm xuất hiện trong nguồn:"
      );
      matchedTerms.slice(0, 3).forEach((m) => {
        const tagsStr = m.sourceTags.map((t) => `[${t}]`).join(" ");
        lines.push(
          `- **${cleanTermLabel(m.term.termVi)}**: ${clip(m.term.dailyExample, 200)} ${tagsStr}`
        );
      });
    } else {
      lines.push(
        "\nTrong các nguồn đang chọn chưa thấy ghi sẵn bước thực hành cụ thể. Bạn có thể chọn thêm một **Bài kinh** ở danh sách nguồn để lấy gợi ý thực tập tương ứng."
      );
    }
  }

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "practice"),
    citationsUsed: sortCitations(citations),
    action: "practice",
  };
}

function buildConnections(
  sources: LocalNotebookSource[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const lines: string[] = [];

  if (sources.length < 2) {
    const src = sources[0];
    citations.add(src.tag);
    lines.push("### Kết nối với kho tài liệu nội bộ");
    lines.push(
      `Bạn đang chọn 1 nguồn (**${src.title}** [${src.tag}]). Hãy chọn thêm ít nhất 1 nguồn nữa để đối chiếu trực tiếp giữa các bài.`
    );
    const related = findRelatedUnselectedLessons(sources, matchedTerms, 3);
    if (related.length > 0) {
      lines.push("\n**Bài kinh trong app liên quan gần nhất:**");
      related.forEach((l) => {
        lines.push(`- **${l.title}** *(${l.refCode})*: ${clip(l.summary, 150)}`);
      });
    }
    return {
      answer: lines.join("\n"),
      followUps: buildFollowUps(sources, matchedTerms, "connections"),
      citationsUsed: sortCitations(citations),
      action: "connections",
      suggestedLessonIds: related.map((l) => l.id),
    };
  }

  lines.push("### Điểm liên kết giữa các nguồn đang chọn");

  const sharedTerms = matchedTerms.filter((m) => m.sourceTags.length >= 2);
  if (sharedTerms.length > 0) {
    lines.push("\n**Khái niệm cùng xuất hiện:**");
    sharedTerms.slice(0, 6).forEach((m) => {
      m.sourceTags.forEach((t) => citations.add(t));
      const tagsStr = m.sourceTags.map((t) => `[${t}]`).join(" ");
      lines.push(
        `- **${cleanTermLabel(m.term.termVi)}** — cùng có mặt trong ${tagsStr}: ${clip(m.term.shortDef, 140)}`
      );
    });
  }

  // Pairwise keyword / theme / direct suttaId overlap
  const bags = sources.map((s) => ({ src: s, ...getSourceTokenBag(s) }));
  const pairs: { a: LocalNotebookSource; b: LocalNotebookSource; shared: string[]; bonusNote: string; score: number }[] = [];

  for (let i = 0; i < bags.length; i++) {
    for (let j = i + 1; j < bags.length; j++) {
      const A = bags[i];
      const B = bags[j];
      const sharedBigrams: string[] = [];
      A.bigrams.forEach((bg) => {
        if (B.bigrams.has(bg)) sharedBigrams.push(bg);
      });
      const sharedToks: string[] = [];
      A.tokens.forEach((t) => {
        if (B.tokens.has(t)) sharedToks.push(t);
      });
      let bonusNote = "";
      let score = sharedBigrams.length * 3 + sharedToks.length * 0.5;
      if (
        (A.src.journal?.suttaId && A.src.journal.suttaId === B.src.lesson?.id) ||
        (B.src.journal?.suttaId && B.src.journal.suttaId === A.src.lesson?.id)
      ) {
        bonusNote = "ghi chép trực tiếp từ bài kinh này";
        score += 10;
      } else if (
        A.src.lesson?.themeId &&
        A.src.lesson.themeId === B.src.lesson?.themeId
      ) {
        bonusNote = `cùng chủ đề “${A.src.lesson.themeName}”`;
        score += 5;
      } else if (
        A.src.journal?.tag &&
        B.src.journal?.tag &&
        normalizeVi(A.src.journal.tag) === normalizeVi(B.src.journal.tag)
      ) {
        bonusNote = `cùng chủ đề “${A.src.journal.tag}”`;
        score += 4;
      }

      if (score >= 2.5) {
        pairs.push({
          a: A.src,
          b: B.src,
          shared: sharedBigrams.slice(0, 3),
          bonusNote,
          score,
        });
      }
    }
  }

  pairs.sort((x, y) => y.score - x.score);
  if (pairs.length > 0) {
    lines.push("\n**Cặp nguồn gắn kết chặt nhất:**");
    pairs.slice(0, 4).forEach((p) => {
      citations.add(p.a.tag);
      citations.add(p.b.tag);
      const reasons = [
        p.bonusNote,
        p.shared.length > 0 ? `từ khóa chung: ${p.shared.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(
        `- [${p.a.tag}] *${p.a.title}* ↔ [${p.b.tag}] *${p.b.title}*${reasons ? ` (${reasons})` : ""}`
      );
    });
  }

  if (sharedTerms.length === 0 && pairs.length === 0) {
    sources.forEach((s) => citations.add(s.tag));
    lines.push(
      "\nCác nguồn đang chọn hiện khá độc lập về từ khóa trực tiếp. Bạn có thể chọn thêm một bài kinh cùng chủ đề ở gợi ý bên dưới để dễ đối chiếu hơn."
    );
  }

  const related = findRelatedUnselectedLessons(sources, matchedTerms, 2);
  if (related.length > 0) {
    lines.push("\n### Gợi ý bài kinh bổ sung từ thư viện app");
    related.forEach((l) => {
      lines.push(`- **${l.title}** *(${l.refCode})*: ${clip(l.summary, 130)}`);
    });
  }

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "connections"),
    citationsUsed: sortCitations(citations),
    action: "connections",
    suggestedLessonIds: related.map((l) => l.id),
  };
}

interface QueryAnalysis {
  raw: string;
  exactClean: string;
  qNorm: string;
  isAccentless: boolean;
  asksList: boolean;
  asksDefinition: boolean;
  asksPractice: boolean;
  asksMisconception: boolean;
  asksConnection: boolean;
  requestedCount: number | null;
  coreTokens: string[];
  coreBigrams: string[];
  corePhrase: string;
  allExactWords: string[];
  allNormTokens: string[];
}

function analyzeQuery(question: string): QueryAnalysis {
  const raw = question.trim();
  const qLower = raw.toLowerCase().normalize("NFC");
  const qNorm = normalizeVi(raw);
  const isAccentless = !hasViDiacritics(qLower);

  const asksList =
    /liệt kê|liet ke|kể tên|ke ten|kể ra|ke ra|nêu ra|neu ra|các điều|cac dieu|những điều|nhung dieu|các bước|cac buoc|gồm những|gom nhung/.test(
      qLower
    );
  const asksDefinition =
    /là gì|la gi|nghĩa là|nghia la|giải thích|giai thich|khái niệm|khai niem|định nghĩa|dinh nghia/.test(
      qLower
    );
  const asksPractice =
    /thực tập|thuc tap|làm sao|lam sao|áp dụng|ap dung|bước nhỏ|buoc nho|cách nào|cach nao|nên làm|nen lam/.test(
      qLower
    );
  const asksMisconception =
    /hiểu nhầm|hieu nham|sai lầm|sai lam|tránh|tranh|lưu ý|luu y|nhầm lẫn|nham lan/.test(
      qLower
    );
  const asksConnection =
    /liên kết|lien ket|điểm chung|diem chung|giống nhau|giong nhau|kết nối|ket noi|đối chiếu|doi chieu/.test(
      qLower
    );

  // Extract requested list count (e.g. "10 điều", "5 giới", "3 bước")
  let requestedCount: number | null = null;
  const countMatch = qLower.match(
    /(?:liệt kê|liet ke|kể|ke|nêu|neu|tìm|tim)?\s*(\d{1,2})\s*(?:điều|dieu|mục|muc|bước|buoc|điểm|diem|cách|cach|tiêu chí|tieu chi|nguyên tắc|nguyen tac|giới|gioi|pháp|phap)/
  );
  if (countMatch) {
    const n = Number(countMatch[1]);
    if (n >= 2 && n <= 30) requestedCount = n;
  }

  // Strip meta request phrases before extracting core content tokens
  let strippedExact = cleanExactText(qLower);
  for (const phrase of QUERY_META_PHRASES) {
    const cleaned = cleanExactText(phrase);
    if (cleaned) {
      strippedExact = ` ${strippedExact} `.split(` ${cleaned} `).join(" ").trim();
    }
  }
  if (requestedCount !== null) {
    strippedExact = ` ${strippedExact} `
      .replace(new RegExp(`\\s${requestedCount}\\s`, "g"), " ")
      .trim();
  }
  // Remove leftover generic request verbs/nouns that shouldn't dilute coverage
  const extraMetaExact = new Set([
    "liệt", "kê", "liet", "ke", "nêu", "neu", "tìm", "tim", "xem", "xin",
    "điều", "dieu", "mục", "muc", "tiêu", "tieu", "chí", "chi",
    "bước", "buoc", "điểm", "diem", "nguyên", "nguyen", "tắc", "tac",
    "trích", "trich", "đoạn", "doan", "lời", "loi", "giảng", "giang",
  ]);

  const rawExactWords = strippedExact.split(" ").filter(Boolean);
  const exactCoreTokens = Array.from(
    new Set(
      rawExactWords.filter(
        (w) =>
          !VI_STOPWORDS_EXACT.has(w) &&
          !extraMetaExact.has(w) &&
          !/^\d+$/.test(w) &&
          (w.length >= 2 || w === "ý" || w === "ỷ")
      )
    )
  );

  // Preserve sequential order (not deduplicated) for accurate Vietnamese bigrams & phrase matching
  const orderedExact = rawExactWords.filter(
    (w) =>
      !VI_STOPWORDS_EXACT.has(w) &&
      !extraMetaExact.has(w) &&
      !/^\d+$/.test(w) &&
      (w.length >= 2 || w === "ý" || w === "ỷ")
  );

  const orderedNorm = tokenizeVi(normalizeVi(strippedExact)).filter(
    (w) => !extraMetaExact.has(w) && !/^\d+$/.test(w)
  );
  const normCoreTokens = Array.from(new Set(orderedNorm));

  const coreTokens = isAccentless ? normCoreTokens : exactCoreTokens;
  const orderedForBigrams = isAccentless ? orderedNorm : orderedExact;
  const coreBigrams: string[] = [];
  for (let i = 0; i < orderedForBigrams.length - 1; i++) {
    const bg = `${orderedForBigrams[i]} ${orderedForBigrams[i + 1]}`;
    if (!coreBigrams.includes(bg)) coreBigrams.push(bg);
  }
  const corePhrase = orderedForBigrams.length >= 2 ? orderedForBigrams.join(" ") : "";

  return {
    raw,
    exactClean: cleanExactText(qLower),
    qNorm,
    isAccentless,
    asksList,
    asksDefinition,
    asksPractice,
    asksMisconception,
    asksConnection,
    requestedCount,
    coreTokens,
    coreBigrams,
    corePhrase,
    allExactWords: rawExactWords,
    allNormTokens: tokenizeVi(qNorm),
  };
}

interface ExtractedListItem {
  text: string;
  sourceTag: string;
}

/**
 * Extracts explicit enumerated clauses from matched source segments without inventing any item
 * outside the selected source text (e.g. "chớ vội tin vì X, chớ tin vì Y, chớ tin vì Z..." or
 * "chỉ vì A, B, C, D hay E").
 */
function extractSourceEnumeratedItems(
  segments: TextSegment[],
  qa: QueryAnalysis
): ExtractedListItem[] {
  const items: ExtractedListItem[] = [];
  const seenKeys: { norm: string; tokens: Set<string> }[] = [];

  const isDuplicateItem = (norm: string, tokens: Set<string>): boolean => {
    for (const prev of seenKeys) {
      if (prev.norm === norm) return true;
      if (prev.norm.includes(norm) || norm.includes(prev.norm)) return true;
      // Treat clauses sharing >= 2 tokens or all tokens of the shorter clause as same item
      const smaller = Math.min(prev.tokens.size, tokens.size);
      if (smaller > 0) {
        let overlap = 0;
        tokens.forEach((t) => {
          if (prev.tokens.has(t)) overlap++;
        });
        if (overlap === smaller) return true;
        // Handle "kinh sach" vs "sach vo" style overlap when both reference books/scripture
        if (
          (prev.norm.includes("kinh sach") || prev.norm.includes("sach vo")) &&
          (norm.includes("kinh sach") || norm.includes("sach vo"))
        ) {
          return true;
        }
      }
    }
    return false;
  };

  const pushItem = (raw: string, sourceTag: string) => {
    const cleaned = raw
      .replace(/^[\s,.;:–—-]+/, "")
      .replace(/[\s,.;:…–—-]+$/, "")
      .replace(/^(và|hay|hoặc|cũng như|chỉ)\s+/i, "")
      .trim();
    if (cleaned.length < 4 || cleaned.length > 140) return;
    const norm = normalizeVi(cleaned).replace(/^(vi|theo|do|boi|duoc|ghi|trong)\s+/g, "").trim();
    if (!norm) return;
    const tokens = new Set(
      norm
        .split(" ")
        .filter((t) => t.length >= 2 && !new Set(["vi", "theo", "do", "boi", "duoc", "ghi", "trong", "cac", "nhung"]).has(t))
    );
    if (isDuplicateItem(norm, tokens)) return;
    seenKeys.push({ norm, tokens });
    items.push({ text: cleaned, sourceTag });
  };

  // Pass 1: explicit clause/inline enumerations (most precise)
  for (const seg of segments) {
    const text = seg.text;
    const lower = text.toLowerCase();

    // Pattern 1: repeated "chớ (vội) tin vì ..." / "đừng (vội) tin vì ..."
    if (/(chớ|đừng)\s+(vội\s+)?tin\s+vì/.test(lower)) {
      const beforeEllipsis = text.split(/\.{2,}|…|\s+[—–-]\s+/)[0] || text;
      const parts = beforeEllipsis.split(/,\s*(?=(?:chớ|đừng)\s+(?:vội\s+)?tin\b)/i);
      if (parts.length >= 2) {
        parts.forEach((p) => {
          const m = p.match(/(?:chớ|đừng)\s+(?:vội\s+)?tin\s+(vì\s+.+)$/i);
          if (m && m[1]) pushItem(m[1], seg.sourceTag);
        });
        continue;
      }
    }

    // Pattern 2: "không nên vội tin chỉ vì A, B, C hay D"
    const onlyBecauseMatch = text.match(
      /(?:chỉ\s+vì|gồm|bao\s+gồm)\s+([^.—–\n]{15,240})/i
    );
    if (onlyBecauseMatch && onlyBecauseMatch[1]) {
      const rawList = onlyBecauseMatch[1];
      const parts = rawList.split(/,\s*|\s+hay\s+|\s+hoặc\s+|\s+và\s+/i);
      if (parts.length >= 2) {
        parts.forEach((p) => pushItem(p, seg.sourceTag));
        continue;
      }
    }

    // Pattern 3: inline numbered items "(1) ... (2) ... (3) ..."
    const numbered = Array.from(
      text.matchAll(/\(\d+\)\s*([^()]{6,180})/g)
    );
    if (numbered.length >= 2) {
      numbered.forEach((m) => {
        if (m[1]) pushItem(m[1], seg.sourceTag);
      });
    }
  }

  // Pass 2: fallback to structured takeaway / practice-step lines ONLY when Pass 1 found nothing
  if (items.length === 0 && qa.asksList) {
    for (const seg of segments) {
      const isStructuredSection =
        seg.sectionLabel === "Ý rút ra" ||
        seg.sectionLabel.startsWith("Thực tập");
      if (!isStructuredSection) continue;
      const hasCore =
        qa.coreTokens.length === 0 ||
        qa.coreTokens.some((t) =>
          qa.isAccentless
            ? ` ${seg.normText} `.includes(` ${t} `)
            : ` ${cleanExactText(seg.text)} `.includes(` ${t} `)
        );
      if (hasCore) pushItem(seg.text, seg.sourceTag);
    }
  }

  return items;
}

function scoreTextStrict(
  rawText: string,
  normText: string,
  qa: QueryAnalysis
): {
  score: number;
  matchedCoreCount: number;
  matchedBigrams: number;
  phraseMatch: boolean;
  coverage: number;
  isRelevant: boolean;
} {
  const exactClean = cleanExactText(rawText);
  const paddedExact = ` ${exactClean} `;
  const paddedNorm = ` ${normText} `;
  const exactWordSet = buildWordSet(rawText);
  const normWordSet = new Set(normText.split(" ").filter(Boolean));

  const targetPadded = qa.isAccentless ? paddedNorm : paddedExact;
  const targetSet = qa.isAccentless ? normWordSet : exactWordSet;

  // Full cleaned phrase match
  const phraseMatch =
    qa.corePhrase.length >= 4 && targetPadded.includes(` ${qa.corePhrase} `);

  // Sequential bigram matches (key for Vietnamese compounds like "chớ vội", "vội tin", "chánh niệm")
  let matchedBigrams = 0;
  for (const bg of qa.coreBigrams) {
    if (targetPadded.includes(` ${bg} `)) {
      matchedBigrams++;
    }
  }

  // Core token matches (strict accent-preserving unless query itself had no accents)
  let matchedCoreCount = 0;
  for (const tok of qa.coreTokens) {
    if (targetSet.has(tok)) {
      matchedCoreCount++;
    }
  }

  const totalCore = qa.coreTokens.length;
  const coverage = totalCore > 0 ? matchedCoreCount / totalCore : 0;

  let score = 0;
  if (phraseMatch) score += 12;
  score += matchedBigrams * 5.5;
  score += matchedCoreCount * 2.2;

  // Hard relevance gate — eliminates mechanical false positives (e.g. "với" vs "vội", "tin nhắn" vs "chớ vội tin")
  let isRelevant = false;
  if (totalCore === 0) {
    isRelevant = false;
  } else if (totalCore === 1) {
    isRelevant = matchedCoreCount === 1;
  } else if (totalCore === 2) {
    isRelevant = phraseMatch || matchedBigrams >= 1 || matchedCoreCount === 2;
  } else {
    // 3+ core content tokens: require phrase/bigram match OR strong >= 60% coverage
    isRelevant =
      phraseMatch ||
      (matchedBigrams >= 1 && matchedCoreCount >= 2) ||
      coverage >= 0.6;
  }

  return {
    score,
    matchedCoreCount,
    matchedBigrams,
    phraseMatch,
    coverage,
    isRelevant,
  };
}

function answerLocalQuestion(
  question: string,
  sources: LocalNotebookSource[],
  segments: TextSegment[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const qa = analyzeQuery(question);

  if (qa.asksConnection && sources.length >= 2 && qa.coreTokens.length <= 4) {
    return buildConnections(sources, matchedTerms);
  }

  // Strict glossary term match inside selected sources
  const matchedQueryTerms = matchedTerms.filter((m) => {
    const labelClean = cleanExactText(cleanTermLabel(m.term.termVi));
    const paliClean = m.term.pali ? cleanExactText(m.term.pali) : "";
    const paddedQ = qa.isAccentless ? ` ${qa.qNorm} ` : ` ${qa.exactClean} `;
    if (qa.isAccentless) {
      const labelNorm = normalizeVi(cleanTermLabel(m.term.termVi));
      const paliNorm = m.term.pali ? normalizeVi(m.term.pali) : "";
      return (
        (labelNorm.length >= 3 && paddedQ.includes(` ${labelNorm} `)) ||
        (paliNorm.length >= 3 && paddedQ.includes(` ${paliNorm} `))
      );
    }
    return (
      (labelClean.length >= 3 && paddedQ.includes(` ${labelClean} `)) ||
      (paliClean.length >= 3 && paddedQ.includes(` ${paliClean} `))
    );
  });

  // Score every segment with strict Vietnamese diacritic-aware matching
  const scoredSegments = segments
    .map((seg) => {
      const strict = scoreTextStrict(seg.text, seg.normText, qa);
      let bonus = 0;

      // Boost matching source title ONLY when segment itself already has relevance
      if (strict.isRelevant) {
        const titleStrict = scoreTextStrict(
          seg.sourceTitle,
          normalizeVi(seg.sourceTitle),
          qa
        );
        if (titleStrict.matchedCoreCount > 0) bonus += 1.2;
        if (qa.asksPractice && seg.isPracticeHint) bonus += 3.0;
        if (qa.asksMisconception && seg.isMisconception) bonus += 3.5;
        if (qa.asksDefinition && seg.isTakeaway) bonus += 1.6;
        // For list/quote questions, prioritize primary scripture excerpts & takeaways over generic summaries
        if (qa.asksList) {
          const isExcerpt =
            !["Tóm tắt", "Giải thích", "Ghi chép"].includes(seg.sectionLabel);
          if (isExcerpt) bonus += 2.2;
          if (seg.sectionLabel === "Tóm tắt") bonus -= 1.0;
          if (/(chớ|đừng)\s+(vội\s+)?tin\s+vì|chỉ\s+vì|bao\s+gồm|\(\d+\)/i.test(seg.text)) {
            bonus += 4.5;
          }
        }
      } else if (
        qa.coreTokens.length === 0 &&
        ((qa.asksPractice && seg.isPracticeHint) ||
          (qa.asksMisconception && seg.isMisconception))
      ) {
        bonus = 3.0;
      }

      const isIntentOnlyHit =
        qa.coreTokens.length === 0 &&
        ((qa.asksPractice && seg.isPracticeHint) ||
          (qa.asksMisconception && seg.isMisconception));

      return {
        seg,
        ...strict,
        totalScore: strict.score + bonus,
        accepted: strict.isRelevant || isIntentOnlyHit,
      };
    })
    .filter((item) => item.accepted)
    .sort((a, b) => b.totalScore - a.totalScore);

  const lines: string[] = [];
  let relevance: LocalRelevance = "none";
  let relevanceNote = "";

  // Check if source title alone matches strongly (for short topic queries)
  const titleMatchedSources = sources.filter((src) => {
    const tStrict = scoreTextStrict(src.title, normalizeVi(src.title), qa);
    return tStrict.isRelevant;
  });

  // Deduplicate top relevant excerpts
  const picked: (typeof scoredSegments)[number][] = [];
  for (const item of scoredSegments) {
    if (picked.length >= 4) break;
    const isDup = picked.some((p) => p.seg.normText === item.seg.normText);
    if (!isDup) picked.push(item);
  }

  // Fallback for no direct match in selected sources — DO NOT return unrelated mechanical text!
  if (picked.length === 0 && matchedQueryTerms.length === 0 && titleMatchedSources.length === 0) {
    const topicLabel =
      qa.corePhrase || qa.coreTokens.join(" ") || question.trim();
    lines.push(
      `Không tìm thấy thông tin liên quan trực tiếp đến **“${clip(topicLabel, 80)}”** trong các nguồn đang chọn.`
    );
    if (matchedTerms.length > 0) {
      lines.push(
        `\n**Nội dung có trong nguồn hiện tại:** ${matchedTerms
          .slice(0, 5)
          .map((m) => cleanTermLabel(m.term.termVi))
          .join(", ")}.`
      );
    }

    // Strictly search OTHER lessons in the local library so the user can add the right source in 1 click
    const unselectedLessons = SUTTA_LESSONS.filter(
      (l) => !sources.some((s) => s.lesson?.id === l.id)
    );
    const libraryMatches = unselectedLessons
      .map((l) => {
        const lText = `${l.title} ${l.summary} ${l.excerptVi} ${l.keyTakeaways.join(" ")} ${l.teacherExplanation.join(" ")}`;
        const strict = scoreTextStrict(lText, normalizeVi(lText), qa);
        const titleBonus = scoreTextStrict(l.title, normalizeVi(l.title), qa).isRelevant ? 6 : 0;
        return { lesson: l, ...strict, total: strict.score + titleBonus };
      })
      .filter((x) => x.isRelevant)
      .sort((a, b) => b.total - a.total)
      .slice(0, 2);

    if (libraryMatches.length > 0) {
      lines.push("\n**Tìm thấy nguồn phù hợp trong thư viện (chạm để thêm):**");
      libraryMatches.forEach((m) => {
        lines.push(
          `- **${m.lesson.title}** *(${m.lesson.refCode})*: ${clip(m.lesson.summary, 150)}`
        );
      });
      return {
        answer: lines.join("\n"),
        followUps: buildFollowUps(sources, matchedTerms, "ask"),
        citationsUsed: [],
        action: "ask",
        suggestedLessonIds: libraryMatches.map((m) => m.lesson.id),
        relevance: "none",
        relevanceNote: "Không có trong nguồn đang chọn · đã gợi ý bài phù hợp",
      };
    }

    return {
      answer: lines.join("\n"),
      followUps: buildFollowUps(sources, matchedTerms, "ask"),
      citationsUsed: [],
      action: "ask",
      relevance: "none",
      relevanceNote: "Không có thông tin liên quan trong nguồn đang chọn",
    };
  }

  // Build focused, honest answer from matched content
  const topSegments = picked.map((p) => p.seg);

  // If user asked for a list / enumeration, extract exact items first instead of dumping generic summary
  const listItems = qa.asksList
    ? extractSourceEnumeratedItems(
        topSegments.length > 0 ? topSegments : segments,
        qa
      )
    : [];

  if (qa.asksList && listItems.length > 0) {
    const isPartialCount =
      qa.requestedCount !== null && listItems.length < qa.requestedCount;

    if (isPartialCount) {
      relevance = "partial";
      relevanceNote = `Chỉ tìm thấy ${listItems.length}/${qa.requestedCount} mục trong bản tóm lược`;
      lines.push(
        `Nguồn đang chọn có đề cập trực tiếp nhưng là **bản tóm lược** — chỉ nêu **${listItems.length}/${qa.requestedCount} mục**, chưa liệt kê đủ ${qa.requestedCount} điều nguyên bản:`
      );
    } else {
      relevance = "direct";
      relevanceNote = `Khớp trực tiếp (${listItems.length} mục từ nguồn đang chọn)`;
      lines.push(`### Các mục tìm thấy trong nguồn đang chọn (${listItems.length})`);
    }

    listItems.forEach((item, idx) => {
      citations.add(item.sourceTag);
      lines.push(`${idx + 1}. ${item.text} [${item.sourceTag}]`);
    });

    // Attach the single best full excerpt (NOT generic summary if an actual scripture quote matched)
    const primaryQuote =
      topSegments.find((s) => s.sectionLabel !== "Tóm tắt") || topSegments[0];
    if (primaryQuote) {
      citations.add(primaryQuote.sourceTag);
      lines.push(
        `\n**${primaryQuote.sectionLabel}:** ${clip(primaryQuote.text, 520)} [${primaryQuote.sourceTag}]`
      );
    }
  } else {
    // Definition / glossary term highlight
    if (matchedQueryTerms.length > 0 && (qa.asksDefinition || qa.coreTokens.length <= 3)) {
      const top = matchedQueryTerms[0];
      top.sourceTags.forEach((t) => citations.add(t));
      const tagsStr = top.sourceTags.map((t) => `[${t}]`).join(" ");
      lines.push(
        `### ${cleanTermLabel(top.term.termVi)}${top.term.pali ? ` *(${top.term.pali})*` : ""}`
      );
      lines.push(`${top.term.plainExplanation} ${tagsStr}`);
      if (top.term.commonMisconception) {
        lines.push(`\n*Lưu ý:* ${top.term.commonMisconception}`);
      }
      relevance = "direct";
      relevanceNote = "Khớp thuật ngữ trong nguồn đang chọn";
    }

    if (picked.length > 0) {
      const best = picked[0];
      const hasStrongHit =
        best.phraseMatch || best.matchedBigrams >= 1 || best.coverage >= 0.75;
      const isPartialList =
        qa.asksList && qa.requestedCount !== null;

      if (relevance === "none") {
        if (isPartialList) {
          relevance = "partial";
          relevanceNote = `Nguồn chỉ có đoạn liên quan, chưa đủ danh sách ${qa.requestedCount} mục`;
        } else {
          relevance = hasStrongHit ? "direct" : "partial";
          relevanceNote = hasStrongHit
            ? "Khớp trực tiếp với câu hỏi"
            : "Liên quan một phần trong nguồn đang chọn";
        }
      }

      if (isPartialList) {
        lines.push(
          `Nguồn đang chọn có đề cập chủ đề này nhưng **chưa có danh sách đầy đủ ${qa.requestedCount} mục**. Dưới đây là phần sát nhất có trong nguồn:`
        );
      } else {
        lines.push(
          lines.length > 0
            ? "\n### Các đoạn liên quan trực tiếp"
            : "### Trích đoạn sát trọng tâm từ nguồn đang chọn"
        );
      }

      // Show only focused top matches (up to 3) with generous clip limit so sentences are never truncated mid-list
      picked.slice(0, 3).forEach((item, idx) => {
        citations.add(item.seg.sourceTag);
        lines.push(
          `- **${item.seg.sectionLabel}:** ${clip(item.seg.text, idx === 0 ? 520 : 340)} [${item.seg.sourceTag}]`
        );
      });
    } else if (titleMatchedSources.length > 0 && lines.length === 0) {
      const src = titleMatchedSources[0];
      citations.add(src.tag);
      relevance = "partial";
      relevanceNote = "Khớp tiêu đề nguồn, chưa có đoạn liệt kê chi tiết";
      lines.push(
        `Nguồn **${src.title}** [${src.tag}] đúng chủ đề nhưng chưa có đoạn chi tiết trả lời trực tiếp cho câu hỏi này.`
      );
      if (src.lesson?.excerptVi) {
        lines.push(
          `\n- **${src.lesson.excerptLabel || "Đoạn kinh"}:** ${clip(src.lesson.excerptVi, 480)} [${src.tag}]`
        );
      }
    }
  }

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "ask"),
    citationsUsed: sortCitations(citations),
    action: "ask",
    relevance,
    relevanceNote,
  };
}

export function runLocalNotebook(params: {
  sources: LocalNotebookSource[];
  action: LocalNotebookAction;
  question?: string;
}): LocalNotebookResult {
  const { sources, action, question = "" } = params;
  const segments = buildSegments(sources);
  const matchedTerms = detectGlossaryTerms(sources);

  switch (action) {
    case "summary":
      return buildSummary(sources, segments, matchedTerms);
    case "guide":
      return buildStudyGuide(sources, segments, matchedTerms);
    case "practice":
      return buildPracticeSteps(sources, segments, matchedTerms);
    case "connections":
      return buildConnections(sources, matchedTerms);
    case "ask":
    default:
      return answerLocalQuestion(question, sources, segments, matchedTerms);
  }
}
