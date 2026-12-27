import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Clock,
  FileText,
  Filter,
  Globe,
  Heart,
  MessageSquare,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { MICRO_PRACTICES } from "../data/microPractices";
import { FAMILY_STORIES } from "../data/stories";
import { SUTTA_LESSONS } from "../data/suttas";
import {
  ActiveTab,
  GuideSession,
  JournalEntry,
  SuttaLesson,
} from "../types/dharma";

type SearchScope = "all" | "page";

interface GlobalSearchModalProps {
  journalEntries: JournalEntry[];
  guideSessions: GuideSession[];
  activeTab: ActiveTab;
  activeLesson: SuttaLesson | null;
  currentPageQuery?: string;
  onApplyPageQuery?: (q: string) => void;
  onSelectGuideSession?: (sessionId: string) => void;
  onClose: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onNavigate: (tab: ActiveTab) => void;
}

const TAB_LABELS: Record<ActiveTab, string> = {
  home: "Lộ trình",
  library: "Kinh điển",
  glossary: "Từ điển",
  quiz: "Ôn tập",
  journal: "Sổ tay",
  guide: "Học 1:1",
};

interface LessonSnippet {
  id: string;
  section: string;
  text: string;
}

export function GlobalSearchModal({
  journalEntries,
  guideSessions,
  activeTab,
  activeLesson,
  currentPageQuery = "",
  onApplyPageQuery,
  onSelectGuideSession,
  onClose,
  onOpenLesson,
  onNavigate,
}: GlobalSearchModalProps) {
  const defaultScope: SearchScope =
    activeLesson || currentPageQuery.trim() !== "" || activeTab !== "home"
      ? "page"
      : "all";

  const [scope, setScope] = useState<SearchScope>(defaultScope);
  const [query, setQuery] = useState(() =>
    defaultScope === "page" ? currentPageQuery : ""
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  const pageLabel = activeLesson ? "Bài đang đọc" : TAB_LABELS[activeTab];
  const canFilterPage =
    !activeLesson &&
    Boolean(onApplyPageQuery) &&
    (activeTab === "home" ||
      activeTab === "library" ||
      activeTab === "glossary" ||
      activeTab === "journal" ||
      activeTab === "guide");

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSwitchScope = (nextScope: SearchScope) => {
    setScope(nextScope);
    if (nextScope === "page" && query.trim() === "" && currentPageQuery) {
      setQuery(currentPageQuery);
    }
    inputRef.current?.focus();
  };

  const applyFilterToPage = (value: string) => {
    if (!canFilterPage || !onApplyPageQuery) return;
    onApplyPageQuery(value.trim());
    onClose();
  };

  const trimmedQuery = query.trim();
  const q = trimmedQuery.toLowerCase();

  // Global search results (Toàn app)
  const allResults = useMemo(() => {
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
      ).slice(0, 6),
      terms: GLOSSARY_TERMS.filter(
        (t) =>
          t.termVi.toLowerCase().includes(q) ||
          (t.pali || "").toLowerCase().includes(q) ||
          (t.sanskrit || "").toLowerCase().includes(q) ||
          (t.hanViet || "").toLowerCase().includes(q) ||
          t.shortDef.toLowerCase().includes(q)
      ).slice(0, 5),
      stories: FAMILY_STORIES.filter(
        (st) =>
          st.title.toLowerCase().includes(q) ||
          st.themeName.toLowerCase().includes(q) ||
          st.lesson.toLowerCase().includes(q)
      ).slice(0, 4),
      notes: journalEntries
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            (n.tag || "").toLowerCase().includes(q) ||
            (n.refCode || "").toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [q, journalEntries]);

  // Inside active lesson search snippets
  const lessonSnippets = useMemo<LessonSnippet[]>(() => {
    if (!activeLesson) return [];
    const items: LessonSnippet[] = [
      { id: "excerpt", section: activeLesson.excerptLabel || "Đoạn kinh gốc", text: activeLesson.excerptVi },
      ...activeLesson.teacherExplanation.map((p, idx) => ({
        id: `exp-${idx}`,
        section: `Giải nghĩa · đoạn ${idx + 1}`,
        text: p,
      })),
      ...activeLesson.keyTakeaways.map((t, idx) => ({
        id: `take-${idx}`,
        section: "Ý nhớ nhanh",
        text: t,
      })),
      ...activeLesson.dailyPractice.steps.map((st, idx) => ({
        id: `prac-${idx}`,
        section: activeLesson.dailyPractice.title,
        text: st,
      })),
      ...activeLesson.misconceptions.map((m, idx) => ({
        id: `misc-${idx}`,
        section: "Hiểu lầm thường gặp",
        text: `${m.wrongThought} → ${m.rightUnderstanding}`,
      })),
    ];
    if (!q) return items.slice(0, 5);
    return items.filter(
      (it) =>
        it.text.toLowerCase().includes(q) || it.section.toLowerCase().includes(q)
    );
  }, [activeLesson, q]);

  const lessonTerms = useMemo(() => {
    if (!activeLesson) return [];
    const linked = GLOSSARY_TERMS.filter((t) =>
      activeLesson.termIds.includes(t.id)
    );
    if (!q) return linked.slice(0, 4);
    return linked.filter(
      (t) =>
        t.termVi.toLowerCase().includes(q) ||
        (t.pali || "").toLowerCase().includes(q) ||
        t.shortDef.toLowerCase().includes(q)
    );
  }, [activeLesson, q]);

  // Page-specific results when not inside a lesson
  const pagePractices = useMemo(() => {
    if (activeLesson || activeTab !== "library") return [];
    if (!q) return MICRO_PRACTICES.slice(0, 3);
    return MICRO_PRACTICES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.whenLabel.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q) ||
        p.steps.some((st) => st.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [activeLesson, activeTab, q]);

  const pageSessions = useMemo(() => {
    if (activeLesson || activeTab !== "guide") return [];
    if (!q) return guideSessions.slice(0, 6);
    return guideSessions
      .filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          (s.tag || "").toLowerCase().includes(q) ||
          s.messages.some((m) => m.content.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [activeLesson, activeTab, guideSessions, q]);

  const pageSuttas = useMemo(() => {
    if (activeLesson || (activeTab !== "home" && activeTab !== "library" && activeTab !== "quiz")) {
      return [];
    }
    if (!q) return SUTTA_LESSONS.slice(0, activeTab === "home" ? 6 : 4);
    return SUTTA_LESSONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.paliTitle.toLowerCase().includes(q) ||
        s.refCode.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.themeName.toLowerCase().includes(q) ||
        s.collection.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [activeLesson, activeTab, q]);

  const pageTerms = useMemo(() => {
    if (activeLesson || (activeTab !== "glossary" && activeTab !== "quiz")) {
      return [];
    }
    if (!q) return GLOSSARY_TERMS.slice(0, activeTab === "glossary" ? 7 : 4);
    return GLOSSARY_TERMS.filter(
      (t) =>
        t.termVi.toLowerCase().includes(q) ||
        (t.pali || "").toLowerCase().includes(q) ||
        (t.sanskrit || "").toLowerCase().includes(q) ||
        (t.hanViet || "").toLowerCase().includes(q) ||
        t.shortDef.toLowerCase().includes(q) ||
        t.plainExplanation.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [activeLesson, activeTab, q]);

  const pageStories = useMemo(() => {
    if (activeLesson || activeTab !== "library") return [];
    if (!q) return FAMILY_STORIES.slice(0, 3);
    return FAMILY_STORIES.filter(
      (st) =>
        st.title.toLowerCase().includes(q) ||
        st.themeName.toLowerCase().includes(q) ||
        st.lesson.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [activeLesson, activeTab, q]);

  const pageNotes = useMemo(() => {
    if (activeLesson || activeTab !== "journal") return [];
    if (!q) return journalEntries.slice(0, 6);
    return journalEntries
      .filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          (n.application || "").toLowerCase().includes(q) ||
          (n.tag || "").toLowerCase().includes(q) ||
          (n.refCode || "").toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [activeLesson, activeTab, journalEntries, q]);

  const allTotal =
    allResults.suttas.length +
    allResults.terms.length +
    allResults.stories.length +
    allResults.notes.length;

  const pageTotal = activeLesson
    ? lessonSnippets.length + lessonTerms.length
    : activeTab === "home"
    ? pageSuttas.length
    : activeTab === "library"
    ? pageSuttas.length + pageStories.length + pagePractices.length
    : activeTab === "glossary"
    ? pageTerms.length
    : activeTab === "journal"
    ? pageNotes.length
    : activeTab === "guide"
    ? pageSessions.length
    : pageSuttas.length + pageTerms.length;

  const placeholderText =
    scope === "all"
      ? "Tìm kinh điển, mã kinh, thuật ngữ, chuyện kể, ghi chép..."
      : activeLesson
      ? `Tìm đoạn giải nghĩa, từ vựng trong “${activeLesson.title}”...`
      : activeTab === "home"
      ? "Tìm bài học, mã kinh, chủ đề trong Lộ trình..."
      : activeTab === "library"
      ? "Tìm kinh điển, chuyện kể, thực tập 3p trong Thư viện..."
      : activeTab === "glossary"
      ? "Tìm Việt, Pāli, Sanskrit, Hán trong Từ điển..."
      : activeTab === "journal"
      ? "Tìm trong ghi chép, chủ đề, mã kinh của Sổ tay..."
      : activeTab === "guide"
      ? "Tìm trong lịch sử hỏi đáp Học 1:1..."
      : "Tìm bài kinh hoặc thuật ngữ để ôn tập...";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 sm:pt-20 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] shadow-2xl overflow-hidden"
      >
        {/* 2-Option Scope Switcher */}
        <div className="px-4 pt-3.5 pb-2.5 border-b border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Phạm vi tìm kiếm"
            className="inline-flex items-center p-1 rounded-xl bg-[#efeae0] dark:bg-[#232724] gap-1 min-w-0 max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={scope === "all"}
              onClick={() => handleSwitchScope("all")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                scope === "all"
                  ? "bg-white dark:bg-[#161816] text-[#8b2635] dark:text-[#e07b87] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Tìm toàn app</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === "page"}
              onClick={() => handleSwitchScope("page")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate max-w-[230px] cursor-pointer ${
                scope === "page"
                  ? "bg-white dark:bg-[#161816] text-[#8b2635] dark:text-[#e07b87] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Trang này: {pageLabel}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#efeae0] dark:hover:bg-[#232724] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-4 sm:px-5 py-3.5 border-b border-[#e4dfd6] dark:border-[#2a2f2b]">
          <Search className="w-4 h-4 text-[#868178] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && scope === "page" && canFilterPage) {
                e.preventDefault();
                applyFilterToPage(query);
              }
            }}
            placeholder={placeholderText}
            className="flex-1 min-w-0 bg-transparent text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ khóa"
              className="p-1 text-[#868178] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {scope === "page" && canFilterPage && (trimmedQuery !== "" || currentPageQuery.trim() !== "") && (
            <button
              type="button"
              onClick={() => applyFilterToPage(query)}
              className="px-2.5 py-1.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer hover:opacity-95 transition-opacity"
            >
              {trimmedQuery ? "Lọc trang" : "Bỏ lọc"}
            </button>
          )}
        </div>

        {/* Results */}
        <div className="max-h-[58vh] overflow-y-auto scroll-thin p-4 sm:p-5 space-y-5">
          {scope === "all" ? (
            allTotal === 0 ? (
              <p className="text-center text-sm text-[#5c5952] dark:text-[#a8a49c] py-8 no-justify">
                Chưa tìm thấy mục nào khớp “{trimmedQuery}”.
              </p>
            ) : (
              <>
                {allResults.suttas.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                      Bài kinh ({allResults.suttas.length})
                    </p>
                    {allResults.suttas.map((s) => (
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

                {allResults.terms.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                      Thuật ngữ ({allResults.terms.length})
                    </p>
                    {allResults.terms.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onNavigate("glossary");
                          onClose();
                        }}
                        className="w-full px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] no-justify">
                          {t.termVi}{" "}
                          {t.pali && (
                            <span className="text-xs italic font-normal text-[#5c5952] dark:text-[#9c9890]">
                              ({t.pali})
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] truncate no-justify">
                          {t.shortDef}
                        </p>
                      </button>
                    ))}
                  </div>
                )}

                {allResults.stories.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                      Chuyện kể 8+ ({allResults.stories.length})
                    </p>
                    {allResults.stories.map((st) => (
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

                {allResults.notes.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                      Ghi chép trong Sổ tay ({allResults.notes.length})
                    </p>
                    {allResults.notes.map((n) => (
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
            )
          ) : pageTotal === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] no-justify">
                {trimmedQuery
                  ? `Không tìm thấy mục nào khớp “${trimmedQuery}” trong ${pageLabel}.`
                  : `Chưa có dữ liệu để tìm trong ${pageLabel}.`}
              </p>
              {trimmedQuery && (
                <button
                  type="button"
                  onClick={() => setScope("all")}
                  className="text-xs font-medium text-[#8b2635] dark:text-[#e07b87] hover:underline cursor-pointer"
                >
                  Thử tìm trong toàn app →
                </button>
              )}
            </div>
          ) : activeLesson ? (
            <>
              {lessonSnippets.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Nội dung trong bài ({lessonSnippets.length})
                  </p>
                  {lessonSnippets.map((item) => (
                    <div
                      key={item.id}
                      className="px-3 py-2.5 rounded-lg bg-[#f2efe9]/70 dark:bg-[#232724]/70 space-y-1"
                    >
                      <p className="text-[11px] font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                        {item.section}
                      </p>
                      <p className="text-xs leading-relaxed text-[#2b2926] dark:text-[#d6d1c7] line-clamp-3">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {lessonTerms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Từ vựng trong bài ({lessonTerms.length})
                  </p>
                  {lessonTerms.map((t) => (
                    <div
                      key={t.id}
                      className="px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
                    >
                      <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] no-justify">
                        {t.termVi}{" "}
                        {t.pali && (
                          <span className="text-xs italic font-normal text-[#5c5952] dark:text-[#9c9890]">
                            ({t.pali})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] no-justify">
                        {t.shortDef}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {pageSuttas.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Bài kinh ({pageSuttas.length})
                  </p>
                  {pageSuttas.map((s) => (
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

              {pageStories.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Chuyện kể 8+ ({pageStories.length})
                  </p>
                  {pageStories.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => applyFilterToPage(st.title)}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Heart className="w-3.5 h-3.5 text-[#8a6a33] shrink-0" />
                        <span className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {st.title}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#868178] shrink-0">
                        {st.themeName}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {pagePractices.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Thực tập 3 phút ({pagePractices.length})
                  </p>
                  {pagePractices.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyFilterToPage(p.title)}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Sparkles className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                        <span className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {p.title}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#868178] shrink-0">
                        <Clock className="w-3 h-3" />
                        {p.duration}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {pageTerms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Thuật ngữ ({pageTerms.length})
                  </p>
                  {pageTerms.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        if (activeTab === "glossary" && onApplyPageQuery) {
                          applyFilterToPage(t.termVi);
                        } else {
                          onNavigate("glossary");
                          onClose();
                        }
                      }}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] no-justify">
                        {t.termVi}{" "}
                        {t.pali && (
                          <span className="text-xs italic font-normal text-[#5c5952] dark:text-[#9c9890]">
                            ({t.pali})
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] truncate no-justify">
                        {t.shortDef}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {pageNotes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Trang sổ tay ({pageNotes.length})
                  </p>
                  {pageNotes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => applyFilterToPage(n.title)}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-[#5c5952] shrink-0" />
                        <span className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {n.title}
                        </span>
                      </div>
                      <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] truncate mt-0.5 pl-5 no-justify">
                        {n.content}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {pageSessions.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] px-2 no-justify">
                    Lịch sử Học 1:1 ({pageSessions.length})
                  </p>
                  {pageSessions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onSelectGuideSession?.(s.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <MessageSquare className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8] shrink-0" />
                        <span className="text-sm text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                          {s.title}
                        </span>
                      </span>
                      {s.tag && (
                        <span className="text-[11px] text-[#868178] shrink-0">
                          {s.tag}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 sm:px-5 py-2.5 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex items-center justify-between gap-3 text-[11px] text-[#868178]">
          <span className="truncate">
            {scope === "page" && canFilterPage
              ? "Nhấn Enter để lọc trực tiếp trên trang"
              : "Nhấn Esc để đóng"}
          </span>
          <span className="font-mono shrink-0">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
