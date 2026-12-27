import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookA,
  BookMarked,
  Check,
  MessageSquarePlus,
  NotebookPen,
  X,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { ActiveTab, GlossaryTerm, SuttaLesson } from "../types/dharma";

interface GlobalSelectionAnnotatorProps {
  activeTab: ActiveTab;
  activeLesson: SuttaLesson | null;
  savedTermIds: string[];
  customTerms: GlossaryTerm[];
  hasBottomChrome: boolean;
  onSaveJournalNote: (payload: {
    title: string;
    content: string;
    note: string;
    tag?: string;
    suttaId?: string;
    refCode?: string;
  }) => void;
  onToggleSaveTerm: (termId: string) => void;
  onAddCustomTerm: (term: GlossaryTerm) => void;
  onNavigate: (tab: ActiveTab) => void;
}

interface SelectionSnapshot {
  text: string;
  cleanedWord: string;
  isVocab: boolean;
  rect: { top: number; bottom: number; left: number; width: number };
  sourceLabel: string;
  sourceTag: string;
  suttaId?: string;
  refCode?: string;
  matchedTerm: GlossaryTerm | null;
}

interface ToastState {
  message: string;
  actionLabel: string;
  targetTab: ActiveTab;
}

const TAB_LABELS: Record<ActiveTab, string> = {
  home: "Trang chủ",
  library: "Thư viện",
  guide: "Học 1:1",
  glossary: "Từ điển",
  quiz: "Ôn tập",
  journal: "Sổ tay",
};

const BUILTIN_CATEGORIES = Array.from(
  new Set(GLOSSARY_TERMS.map((t) => t.category))
);
const CUSTOM_CATEGORY = "Từ vựng tự thêm";

function normalizeSelectedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function stripSurroundingPunctuation(raw: string): string {
  return raw
    .replace(/^[“”"'‘’`()\[\]{},.;:!?…—–\-/\\]+/, "")
    .replace(/[“”"'‘’`()\[\]{},.;:!?…—–\-/\\]+$/, "")
    .trim();
}

function isVocabCandidate(text: string): boolean {
  if (!text || text.includes("\n")) return false;
  const cleaned = stripSurroundingPunctuation(text);
  if (!cleaned || cleaned.length > 80) return false;
  const words = cleaned.split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= 6;
}

function looksLikePaliOrSanskrit(text: string): boolean {
  return /[āīūṅñṭḍṇḷṃḥśṣṛṝ]/i.test(text);
}

function normalizeLookup(s: string): string {
  return stripSurroundingPunctuation(s)
    .replace(/\s*\(.*?\)\s*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function findMatchingTerm(
  word: string,
  allTerms: GlossaryTerm[]
): GlossaryTerm | null {
  const key = normalizeLookup(word);
  if (!key) return null;
  return (
    allTerms.find((t) => {
      if (normalizeLookup(t.termVi) === key) return true;
      if (t.pali && normalizeLookup(t.pali) === key) return true;
      if (t.sanskrit && normalizeLookup(t.sanskrit) === key) return true;
      if (t.hanViet && t.hanViet.trim().toLowerCase() === key) return true;
      return false;
    }) ?? null
  );
}

function isEditableOrAnnotatorNode(node: Node | null): boolean {
  if (!node) return false;
  const el =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as Element)
      : node.parentElement;
  if (!el) return false;
  return Boolean(
    el.closest(
      'input, textarea, select, [contenteditable="true"], [data-selection-annotator]'
    )
  );
}

function buildAutoTitle(text: string, sourceLabel: string): string {
  const singleLine = text.replace(/\s+/g, " ").trim();
  if (singleLine.length <= 42) return `Ghi chú: “${singleLine}”`;
  const words = singleLine.split(" ");
  let acc = "";
  for (const w of words) {
    if ((acc + " " + w).trim().length > 38) break;
    acc = (acc + " " + w).trim();
  }
  return acc ? `Ghi chú: “${acc}…”` : `Ghi chú từ ${sourceLabel}`;
}

export function GlobalSelectionAnnotator({
  activeTab,
  activeLesson,
  savedTermIds,
  customTerms,
  hasBottomChrome,
  onSaveJournalNote,
  onToggleSaveTerm,
  onAddCustomTerm,
  onNavigate,
}: GlobalSelectionAnnotatorProps) {
  const [selectionSnap, setSelectionSnap] = useState<SelectionSnapshot | null>(
    null
  );
  const [composerSnap, setComposerSnap] = useState<SelectionSnapshot | null>(
    null
  );
  const [destination, setDestination] = useState<"journal" | "dictionary">(
    "journal"
  );

  // Journal composer fields
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteTag, setNoteTag] = useState("");

  // Dictionary composer fields
  const [termLabel, setTermLabel] = useState("");
  const [termPali, setTermPali] = useState("");
  const [termCategory, setTermCategory] = useState(CUSTOM_CATEGORY);
  const [termDef, setTermDef] = useState("");

  // Confirmation toast
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const noteInputRef = useRef<HTMLTextAreaElement | null>(null);
  const termInputRef = useRef<HTMLTextAreaElement | null>(null);

  const allTerms = useMemo(
    () => [...customTerms, ...GLOSSARY_TERMS],
    [customTerms]
  );

  const categoryOptions = useMemo(
    () => [CUSTOM_CATEGORY, ...BUILTIN_CATEGORIES],
    []
  );

  const showToast = useCallback((next: ToastState) => {
    setToast(next);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const readCurrentSelection = useCallback(() => {
    if (composerSnap) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setSelectionSnap(null);
      return;
    }

    if (
      isEditableOrAnnotatorNode(sel.anchorNode) ||
      isEditableOrAnnotatorNode(sel.focusNode)
    ) {
      return;
    }

    const raw = sel.toString();
    const text = normalizeSelectedText(raw);
    if (!text || text.length > 2500) {
      setSelectionSnap(null);
      return;
    }

    const range = sel.getRangeAt(0);
    let rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      const firstRect = range.getClientRects()[0];
      if (!firstRect) {
        setSelectionSnap(null);
        return;
      }
      rect = firstRect;
    }

    const isVocab = isVocabCandidate(text);
    const cleanedWord = stripSurroundingPunctuation(text);
    const matchedTerm = isVocab ? findMatchingTerm(cleanedWord, allTerms) : null;
    const sourceLabel = activeLesson
      ? activeLesson.title
      : TAB_LABELS[activeTab];
    const sourceTag = activeLesson
      ? activeLesson.themeName
      : TAB_LABELS[activeTab];

    setSelectionSnap({
      text,
      cleanedWord,
      isVocab,
      rect: {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
      },
      sourceLabel,
      sourceTag,
      suttaId: activeLesson?.id,
      refCode: activeLesson?.refCode,
      matchedTerm,
    });
  }, [activeLesson, activeTab, allTerms, composerSnap]);

  useEffect(() => {
    const scheduleRead = (delayMs: number) => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        readCurrentSelection();
      }, delayMs);
    };

    const onMouseUp = () => scheduleRead(20);
    const onTouchEnd = () => scheduleRead(180);
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.shiftKey || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        scheduleRead(80);
      }
    };
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.toString().trim()) {
        if (!composerSnap) setSelectionSnap(null);
        return;
      }
      scheduleRead(180);
    };
    const onScroll = () => {
      if (!composerSnap) setSelectionSnap(null);
    };

    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("selectionchange", onSelectionChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("selectionchange", onSelectionChange);
      window.removeEventListener("scroll", onScroll);
    };
  }, [composerSnap, readCurrentSelection]);

  // Dismiss floating pill on tab/lesson change
  useEffect(() => {
    setSelectionSnap(null);
  }, [activeTab, activeLesson?.id]);

  // Close composer with Escape
  useEffect(() => {
    if (!composerSnap) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setComposerSnap(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [composerSnap]);

  // Gently focus primary textarea when composer opens on desktop/tablet
  useEffect(() => {
    if (!composerSnap) return;
    if (window.innerWidth < 640) return;
    const timer = window.setTimeout(() => {
      if (destination === "journal") {
        noteInputRef.current?.focus();
      } else {
        termInputRef.current?.focus();
      }
    }, 40);
    return () => window.clearTimeout(timer);
  }, [composerSnap, destination]);

  const openComposer = (
    snap: SelectionSnapshot,
    initialDest: "journal" | "dictionary"
  ) => {
    setComposerSnap(snap);
    setSelectionSnap(null);
    setDestination(initialDest);

    setNoteTitle(buildAutoTitle(snap.text, snap.sourceLabel));
    setNoteBody("");
    setNoteTag(snap.sourceTag);

    const isPali = looksLikePaliOrSanskrit(snap.cleanedWord);
    setTermLabel(snap.cleanedWord);
    setTermPali(isPali ? snap.cleanedWord : "");
    setTermCategory(CUSTOM_CATEGORY);
    setTermDef("");
  };

  const closeComposer = () => {
    setComposerSnap(null);
  };

  const clearBrowserSelection = () => {
    try {
      window.getSelection()?.removeAllRanges();
    } catch {
      // Ignore selection clearing errors
    }
  };

  const handleSaveJournal = () => {
    if (!composerSnap) return;
    const cleanTitle =
      noteTitle.trim() || buildAutoTitle(composerSnap.text, composerSnap.sourceLabel);
    onSaveJournalNote({
      title: cleanTitle.slice(0, 200),
      content: composerSnap.text.slice(0, 8000),
      note: noteBody.trim().slice(0, 600),
      tag: noteTag.trim().slice(0, 60) || undefined,
      suttaId: composerSnap.suttaId,
      refCode: composerSnap.refCode,
    });
    closeComposer();
    clearBrowserSelection();
    showToast({
      message: "Đã lưu ghi chú vào Sổ tay",
      actionLabel: "Mở Sổ tay",
      targetTab: "journal",
    });
  };

  const handleSaveDictionary = () => {
    if (!composerSnap) return;
    const matched = composerSnap.matchedTerm;
    const extraNote = termDef.trim();

    if (matched) {
      const alreadySaved =
        Boolean(matched.isCustom) || savedTermIds.includes(matched.id);
      if (!alreadySaved) {
        onToggleSaveTerm(matched.id);
      }
      if (extraNote) {
        onSaveJournalNote({
          title: `Từ vựng: ${matched.termVi}`,
          content: matched.pali
            ? `${matched.termVi} (${matched.pali})`
            : matched.termVi,
          note: extraNote.slice(0, 600),
          tag: composerSnap.sourceTag,
          suttaId: composerSnap.suttaId,
          refCode: composerSnap.refCode,
        });
      }
      closeComposer();
      clearBrowserSelection();
      showToast({
        message:
          !alreadySaved && extraNote
            ? `Đã lưu “${matched.termVi}” vào Từ điển & ghi chú vào Sổ tay`
            : !alreadySaved
            ? `Đã lưu “${matched.termVi}” vào Từ điển`
            : "Đã lưu ghi chú từ vựng vào Sổ tay",
        actionLabel: !alreadySaved ? "Mở Từ điển" : "Mở Sổ tay",
        targetTab: !alreadySaved ? "glossary" : "journal",
      });
      return;
    }

    const cleanTerm = termLabel.trim();
    if (!cleanTerm) return;

    const newTerm: GlossaryTerm = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      termVi: cleanTerm.slice(0, 80),
      ...(termPali.trim() ? { pali: termPali.trim().slice(0, 80) } : {}),
      category: termCategory || CUSTOM_CATEGORY,
      shortDef:
        extraNote.slice(0, 400) ||
        `Từ vựng tự lưu từ ${composerSnap.sourceLabel}.`,
      plainExplanation:
        extraNote.slice(0, 1200) ||
        `Bạn đã đánh dấu từ này khi đọc “${composerSnap.sourceLabel}”.`,
      dailyExample: "",
      commonMisconception: "",
      relatedSuttaIds: composerSnap.suttaId ? [composerSnap.suttaId] : [],
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    onAddCustomTerm(newTerm);
    closeComposer();
    clearBrowserSelection();
    showToast({
      message: `Đã lưu “${newTerm.termVi}” vào Từ điển`,
      actionLabel: "Mở Từ điển",
      targetTab: "glossary",
    });
  };

  // Compute safe viewport position for desktop/tablet floating pill
  const floatingStyle = useMemo(() => {
    if (!selectionSnap || typeof window === "undefined") return undefined;
    if (window.innerWidth < 640) return undefined;

    const pillWidth = selectionSnap.isVocab ? 236 : 138;
    const pillHeight = 42;
    const margin = 12;

    const centerX = selectionSnap.rect.left + selectionSnap.rect.width / 2;
    const left = Math.min(
      window.innerWidth - pillWidth - margin,
      Math.max(margin, centerX - pillWidth / 2)
    );

    const spaceAbove = selectionSnap.rect.top;
    const top =
      spaceAbove > pillHeight + 18
        ? selectionSnap.rect.top - pillHeight - 10
        : Math.min(
            window.innerHeight - pillHeight - margin,
            selectionSnap.rect.bottom + 10
          );

    return { top: `${top}px`, left: `${left}px` };
  }, [selectionSnap]);

  const isMatchedAlreadySaved = composerSnap?.matchedTerm
    ? Boolean(composerSnap.matchedTerm.isCustom) ||
      savedTermIds.includes(composerSnap.matchedTerm.id)
    : false;

  return (
    <>
      {/* Floating quick action pill when text is highlighted */}
      {selectionSnap && !composerSnap && (
        <div
          data-selection-annotator
          role="toolbar"
          aria-label="Ghi chú cho đoạn vừa bôi đen"
          style={floatingStyle}
          onMouseDown={(e) => e.preventDefault()}
          className={`fixed z-50 inline-flex items-center gap-1 p-1 rounded-xl border border-[#d8d1c5] dark:border-[#343b35] bg-[#faf8f4] dark:bg-[#1f2320] shadow-xl ${
            floatingStyle
              ? ""
              : `left-1/2 -translate-x-1/2 ${
                  hasBottomChrome
                    ? "bottom-[calc(5.2rem+env(safe-area-inset-bottom))]"
                    : "bottom-6"
                }`
          }`}
        >
          <button
            type="button"
            onClick={() => openComposer(selectionSnap, "journal")}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 shrink-0" />
            <span>Ghi chú</span>
          </button>

          {selectionSnap.isVocab && (
            <button
              type="button"
              onClick={() => openComposer(selectionSnap, "dictionary")}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#343934] bg-white dark:bg-[#262b27] text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#8b2635]/50 hover:text-[#8b2635] dark:hover:text-[#e07b87] text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
            >
              <BookA className="w-3.5 h-3.5 shrink-0" />
              <span>Từ điển</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setSelectionSnap(null);
              clearBrowserSelection();
            }}
            aria-label="Ẩn thanh ghi chú"
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-[#6a665f] dark:text-[#9c9890] hover:bg-[#f2efe9] dark:hover:bg-[#2a2f2b] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick personal note / dictionary composer modal */}
      {composerSnap && (
        <div
          data-selection-annotator
          role="dialog"
          aria-modal="true"
          aria-label="Thêm ghi chú cá nhân hoặc lưu từ vựng"
          onClick={closeComposer}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[500px] max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#1b1f1c] shadow-2xl p-5 sm:p-6 space-y-4"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <h2 className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-snug">
                  {composerSnap.isVocab
                    ? "Lưu ghi chú hoặc từ vựng"
                    : "Thêm ghi chú cá nhân"}
                </h2>
                <p className="text-xs text-[#6a665f] dark:text-[#9c9890] truncate no-justify">
                  {composerSnap.refCode
                    ? `${composerSnap.refCode} · ${composerSnap.sourceLabel}`
                    : composerSnap.sourceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={closeComposer}
                aria-label="Đóng hộp ghi chú"
                className="p-1.5 rounded-lg text-[#6a665f] dark:text-[#9c9890] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Destination switcher (only for vocab candidates: single word / short phrase) */}
            {composerSnap.isVocab && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#232824]">
                <button
                  type="button"
                  onClick={() => setDestination("journal")}
                  className={`inline-flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    destination === "journal"
                      ? "bg-white dark:bg-[#161816] text-[#8b2635] dark:text-[#e07b87] shadow-sm"
                      : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                  }`}
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                  <span>Sổ tay cá nhân</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDestination("dictionary")}
                  className={`inline-flex items-center justify-center gap-1.5 h-8 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    destination === "dictionary"
                      ? "bg-white dark:bg-[#161816] text-[#8b2635] dark:text-[#e07b87] shadow-sm"
                      : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                  }`}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>Từ điển</span>
                </button>
              </div>
            )}

            {/* Selected excerpt preview */}
            <div className="pl-3.5 border-l-2 border-[#8a6a33] dark:border-[#c9a96e] py-0.5 max-h-24 overflow-y-auto scroll-thin">
              <p className="font-serif italic text-sm leading-relaxed text-[#2b2926] dark:text-[#dbd6ce] no-justify whitespace-pre-wrap">
                “{composerSnap.text}”
              </p>
            </div>

            {destination === "journal" ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="annotator-note-title"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Tiêu đề ngắn
                  </label>
                  <input
                    id="annotator-note-title"
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    maxLength={200}
                    placeholder="Ví dụ: Lời nhắc về sự bình tâm..."
                    className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="annotator-note-body"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Ghi chú cá nhân
                  </label>
                  <textarea
                    id="annotator-note-body"
                    ref={noteInputRef}
                    rows={3}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSaveJournal();
                      }
                    }}
                    maxLength={600}
                    placeholder="Viết suy ngẫm, cảm nhận hoặc cách áp dụng cho riêng bạn (không bắt buộc)..."
                    className="w-full p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50 leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="annotator-note-tag"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Nhãn / chủ đề
                  </label>
                  <input
                    id="annotator-note-tag"
                    type="text"
                    value={noteTag}
                    onChange={(e) => setNoteTag(e.target.value)}
                    maxLength={60}
                    placeholder="Ví dụ: An lạc, Đời sống..."
                    className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeComposer}
                    className="px-3.5 h-9 rounded-lg text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveJournal}
                    className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <NotebookPen className="w-3.5 h-3.5" />
                    <span>Lưu vào Sổ tay</span>
                  </button>
                </div>
              </div>
            ) : composerSnap.matchedTerm ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-serif font-semibold text-base text-[#1e1d1a] dark:text-[#ece8e1]">
                        {composerSnap.matchedTerm.termVi}
                      </span>
                      {composerSnap.matchedTerm.pali && (
                        <span className="font-serif italic text-xs text-[#1f4a3c] dark:text-[#89bda8]">
                          {composerSnap.matchedTerm.pali}
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        isMatchedAlreadySaved
                          ? "text-[#1f4a3c] dark:text-[#89bda8]"
                          : "text-[#8a6a33] dark:text-[#c9a96e]"
                      }`}
                    >
                      {isMatchedAlreadySaved ? "Đã có trong Từ điển" : "Có sẵn trong Từ điển"}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c] no-justify">
                    {composerSnap.matchedTerm.shortDef}
                  </p>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="annotator-dict-note"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Ghi chú riêng cho từ này (nếu nhập sẽ lưu kèm vào Sổ tay)
                  </label>
                  <textarea
                    id="annotator-dict-note"
                    ref={termInputRef}
                    rows={3}
                    value={termDef}
                    onChange={(e) => setTermDef(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSaveDictionary();
                      }
                    }}
                    maxLength={600}
                    placeholder="Ví dụ: Gặp trong câu kinh hôm nay, nhớ lại cảm giác khi..."
                    className="w-full p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeComposer}
                    className="px-3.5 h-9 rounded-lg text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={isMatchedAlreadySaved && !termDef.trim()}
                    onClick={handleSaveDictionary}
                    className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-xs font-medium cursor-pointer disabled:cursor-default transition-colors"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>
                      {!isMatchedAlreadySaved
                        ? "Lưu vào Từ điển"
                        : termDef.trim()
                        ? "Lưu ghi chú vào Sổ tay"
                        : "Đã lưu trong Từ điển"}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="annotator-term-label"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Từ / cụm từ
                  </label>
                  <input
                    id="annotator-term-label"
                    type="text"
                    value={termLabel}
                    onChange={(e) => setTermLabel(e.target.value)}
                    maxLength={80}
                    className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="annotator-term-pali"
                      className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                    >
                      Pāli / Gốc từ (tùy chọn)
                    </label>
                    <input
                      id="annotator-term-pali"
                      type="text"
                      value={termPali}
                      onChange={(e) => setTermPali(e.target.value)}
                      maxLength={80}
                      placeholder="Ví dụ: Manopubbaṅgamā"
                      className="w-full h-9 px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs font-serif italic text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] placeholder:font-sans placeholder:not-italic focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="annotator-term-cat"
                      className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                    >
                      Nhóm
                    </label>
                    <select
                      id="annotator-term-cat"
                      value={termCategory}
                      onChange={(e) => setTermCategory(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50"
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="annotator-term-def"
                    className="block text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]"
                  >
                    Nghĩa / ghi chú cá nhân
                  </label>
                  <textarea
                    id="annotator-term-def"
                    ref={termInputRef}
                    rows={3}
                    value={termDef}
                    onChange={(e) => setTermDef(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        handleSaveDictionary();
                      }
                    }}
                    maxLength={800}
                    placeholder="Giải nghĩa ngắn gọn hoặc điều bạn muốn ghi nhớ về từ này..."
                    className="w-full p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/50 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeComposer}
                    className="px-3.5 h-9 rounded-lg text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    disabled={!termLabel.trim()}
                    onClick={handleSaveDictionary}
                    className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-xs font-medium cursor-pointer disabled:cursor-default transition-colors"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Lưu vào Từ điển</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle confirmation toast */}
      {toast && (
        <div
          data-selection-annotator
          role="status"
          aria-live="polite"
          className={`fixed z-50 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[#d8d1c5] dark:border-[#343b35] bg-[#1f4a3c] dark:bg-[#263830] text-[#faf8f4] shadow-lg text-xs font-medium max-w-[92vw] ${
            hasBottomChrome
              ? "bottom-[calc(5.2rem+env(safe-area-inset-bottom))] md:bottom-6"
              : "bottom-6"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{toast.message}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              const target = toast.targetTab;
              setToast(null);
              onNavigate(target);
            }}
            className="underline underline-offset-4 whitespace-nowrap shrink-0 hover:opacity-90 cursor-pointer"
          >
            {toast.actionLabel}
          </button>
        </div>
      )}
    </>
  );
}
