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

export interface LocalNotebookResult {
  answer: string;
  followUps: string[];
  citationsUsed: string[];
  action: LocalNotebookAction;
  suggestedLessonIds?: string[];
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

function answerLocalQuestion(
  question: string,
  sources: LocalNotebookSource[],
  segments: TextSegment[],
  matchedTerms: MatchedTermInfo[]
): LocalNotebookResult {
  const citations = new Set<string>();
  const qLower = question.toLowerCase().trim();
  const qNorm = normalizeVi(question);
  const qTokens = tokenizeVi(qNorm);
  const qTokenSet = new Set(qTokens);
  const qBigrams = buildBigrams(qTokens);

  const asksDefinition = /la gi|nghia la|giai thich|khai niem|dinh nghia/.test(qNorm);
  const asksPractice = /thuc tap|lam sao|ap dung|buoc nho|cach nao|nen lam/.test(qNorm);
  const asksMisconception = /hieu nham|sai lam|tranh|luu y|nham lan/.test(qNorm);
  const asksConnection = /lien ket|diem chung|giong nhau|ket noi|doi chieu/.test(qNorm);

  if (asksConnection && sources.length >= 2 && qTokens.length <= 5) {
    return buildConnections(sources, matchedTerms);
  }

  // Check if question asks specifically about a glossary term present in selected sources
  const matchedQueryTerms = matchedTerms.filter((m) => {
    const labelNorm = normalizeVi(cleanTermLabel(m.term.termVi));
    const paliNorm = m.term.pali ? normalizeVi(m.term.pali) : "";
    return (
      (labelNorm.length >= 3 && ` ${qNorm} `.includes(` ${labelNorm} `)) ||
      (paliNorm.length >= 3 && ` ${qNorm} `.includes(` ${paliNorm} `))
    );
  });

  // Score every segment in selected sources
  const scoredSegments = segments
    .map((seg) => {
      let score = 0;
      const paddedSeg = ` ${seg.normText} `;

      if (qNorm.length >= 6 && paddedSeg.includes(` ${qNorm} `)) {
        score += 10;
      }

      qBigrams.forEach((bg) => {
        if (seg.bigrams.has(bg)) score += 3.5;
      });

      let matchedCount = 0;
      qTokenSet.forEach((tok) => {
        if (seg.tokenSet.has(tok)) {
          score += 1.6;
          matchedCount++;
        }
      });

      // Exact accented word bonus
      qLower
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .forEach((w) => {
          const clean = w.replace(/[?,.;:!"“”()]/g, "");
          if (clean.length >= 3 && seg.lowerText.includes(clean)) {
            score += 0.9;
          }
        });

      if (asksPractice && seg.isPracticeHint) score += 2.2;
      if (asksMisconception && seg.isMisconception) score += 3.0;
      if (asksDefinition && seg.isTakeaway) score += 1.5;

      // Boost if title itself matches query token
      const titleNorm = normalizeVi(seg.sourceTitle);
      if (qTokens.some((t) => titleNorm.includes(t))) score += 0.8;

      return { seg, score, matchedCount };
    })
    .filter((item) => {
      if (asksPractice && qTokens.length <= 2) return item.seg.isPracticeHint;
      if (asksMisconception && qTokens.length <= 2) return item.seg.isMisconception;
      return item.score >= 2.2 || (item.matchedCount >= 1 && qTokenSet.size === 1);
    })
    .sort((a, b) => b.score - a.score);

  const lines: string[] = [];

  if (matchedQueryTerms.length > 0 && (asksDefinition || qTokens.length <= 3)) {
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
  }

  // Deduplicate top excerpts
  const picked: TextSegment[] = [];
  for (const item of scoredSegments) {
    if (picked.length >= 5) break;
    const isDup = picked.some((p) => p.normText === item.seg.normText);
    if (!isDup) picked.push(item.seg);
  }

  if (picked.length > 0) {
    lines.push(
      lines.length > 0
        ? "\n### Các đoạn liên quan trong nguồn đang chọn"
        : "### Trích đoạn khớp trực tiếp từ nguồn đang chọn"
    );
    picked.forEach((seg) => {
      citations.add(seg.sourceTag);
      lines.push(
        `- **${seg.sectionLabel}:** ${clip(seg.text, 240)} [${seg.sourceTag}]`
      );
    });
  }

  if (lines.length === 0) {
    lines.push(
      "Trong các nguồn đang chọn chưa thấy đoạn nào khớp trực tiếp với câu hỏi này."
    );
    if (matchedTerms.length > 0) {
      lines.push(
        `\n**Chủ đề có sẵn trong nguồn hiện tại:** ${matchedTerms
          .slice(0, 5)
          .map((m) => cleanTermLabel(m.term.termVi))
          .join(", ")}.`
      );
    }

    // Search OTHER lessons across the whole local library
    const unselectedLessons = SUTTA_LESSONS.filter(
      (l) => !sources.some((s) => s.lesson?.id === l.id)
    );
    const libraryMatches = unselectedLessons
      .map((l) => {
        const lNorm = normalizeVi(
          `${l.title} ${l.summary} ${l.keyTakeaways.join(" ")} ${l.excerptVi}`
        );
        let score = 0;
        if (qNorm.length >= 5 && lNorm.includes(qNorm)) score += 6;
        qBigrams.forEach((bg) => {
          if (lNorm.includes(bg)) score += 2.5;
        });
        qTokenSet.forEach((tok) => {
          if (` ${lNorm} `.includes(` ${tok} `)) score += 1;
        });
        return { lesson: l, score };
      })
      .filter((x) => x.score >= 2.2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    if (libraryMatches.length > 0) {
      lines.push("\n**Tìm thấy ở bài kinh khác trong app (bạn có thể thêm vào nguồn):**");
      libraryMatches.forEach((m) => {
        lines.push(
          `- **${m.lesson.title}** *(${m.lesson.refCode})*: ${clip(m.lesson.summary, 140)}`
        );
      });
      return {
        answer: lines.join("\n"),
        followUps: buildFollowUps(sources, matchedTerms, "ask"),
        citationsUsed: [],
        action: "ask",
        suggestedLessonIds: libraryMatches.map((m) => m.lesson.id),
      };
    }

    return {
      answer: lines.join("\n"),
      followUps: buildFollowUps(sources, matchedTerms, "ask"),
      citationsUsed: [],
      action: "ask",
    };
  }

  return {
    answer: lines.join("\n"),
    followUps: buildFollowUps(sources, matchedTerms, "ask"),
    citationsUsed: sortCitations(citations),
    action: "ask",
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
