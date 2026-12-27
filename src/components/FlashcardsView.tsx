import { useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { CustomFlashcard, GlossaryTerm } from "../types/dharma";

interface FlashcardItem {
  id: string;
  kicker: string;
  frontTitle: string;
  frontHint?: string;
  backMain: string;
  backSub: string;
  isCustom?: boolean;
}

interface FlashcardsViewProps {
  savedTermIds: string[];
  customTerms?: GlossaryTerm[];
  masteredIds: string[];
  customCards: CustomFlashcard[];
  onToggleMastered: (cardId: string, mastered: boolean) => void;
  onDeleteCustomCard: (cardId: string) => void;
}

type DeckMode = "saved" | "terms" | "suttas" | "custom";

export function FlashcardsView({
  savedTermIds,
  customTerms = [],
  masteredIds,
  customCards,
  onToggleMastered,
  onDeleteCustomCard,
}: FlashcardsViewProps) {
  const [deckMode, setDeckMode] = useState<DeckMode>("terms");
  const [gentleOnly, setGentleOnly] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const allTerms = useMemo(
    () => [...customTerms, ...GLOSSARY_TERMS],
    [customTerms]
  );

  const savedDeckCount = useMemo(
    () =>
      allTerms.filter((t) => Boolean(t.isCustom) || savedTermIds.includes(t.id))
        .length,
    [allTerms, savedTermIds]
  );

  const cards: FlashcardItem[] = useMemo(() => {
    if (deckMode === "custom") {
      return customCards.map((c) => ({
        id: c.id,
        kicker: c.id.startsWith("card-from-")
          ? "Thẻ chuyển từ Sổ tay"
          : "Thẻ tự tạo",
        frontTitle: c.front,
        frontHint: c.hint,
        backMain: c.back,
        backSub: "Lời ghi nhớ riêng bạn đã lưu để ôn nhẹ nhàng.",
        isCustom: true,
      }));
    }

    if (deckMode === "suttas") {
      return SUTTA_LESSONS.map((s) => ({
        id: `sutta-${s.id}`,
        kicker: `${s.refCode} · Ý chính bài kinh`,
        frontTitle: s.title,
        frontHint: s.themeName,
        backMain: s.summary,
        backSub: `Thực tập nhỏ: ${s.dailyPractice.title}`,
      }));
    }

    const base =
      deckMode === "saved"
        ? allTerms.filter(
            (t) => Boolean(t.isCustom) || savedTermIds.includes(t.id)
          )
        : allTerms;

    return base.map((t) => ({
      id: `term-${t.id}`,
      kicker: t.isCustom ? `${t.category} · Tự thêm` : t.category,
      frontTitle: t.termVi,
      frontHint: [t.pali, t.hanViet].filter(Boolean).join(" · "),
      backMain: t.shortDef,
      backSub: t.dailyExample
        ? `Ví dụ: ${t.dailyExample}`
        : t.plainExplanation && t.plainExplanation !== t.shortDef
        ? t.plainExplanation
        : "Thuật ngữ tự thêm từ bài đọc.",
    }));
  }, [deckMode, allTerms, savedTermIds, customCards]);

  const orderedCards = useMemo(() => {
    if (!gentleOnly) return cards;
    const unmastered = cards.filter((c) => !masteredIds.includes(c.id));
    return unmastered.length > 0 ? unmastered : cards;
  }, [cards, gentleOnly, masteredIds]);

  const safeIndex = orderedCards.length > 0 ? index % orderedCards.length : 0;
  const currentCard = orderedCards[safeIndex];
  const masteredInDeck = cards.filter((c) => masteredIds.includes(c.id)).length;

  const switchDeck = (mode: DeckMode) => {
    setDeckMode(mode);
    setIndex(0);
    setFlipped(false);
  };

  const handleMark = (mastered: boolean) => {
    if (!currentCard || orderedCards.length === 0) return;
    onToggleMastered(currentCard.id, mastered);
    setFlipped(false);
    setIndex((prev) => (prev + 1) % orderedCards.length);
  };

  // Laptop keyboard shortcuts: Space/Enter flips, Left = review again, Right = mastered
  useEffect(() => {
    if (cards.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isTyping) return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleMark(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleMark(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="space-y-8">
      {/* Deck selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start max-w-full overflow-x-auto">
          {(
            [
              ["terms", `Thuật ngữ (${allTerms.length})`],
              ["saved", `Đã lưu (${savedDeckCount})`],
              ["suttas", `Ý chính kinh (${SUTTA_LESSONS.length})`],
              ["custom", `Tự tạo (${customCards.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => switchDeck(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                deckMode === id
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setGentleOnly((v) => !v);
              setIndex(0);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              gentleOnly
                ? "border-[#1f4a3c] bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724]"
            }`}
          >
            {gentleOnly ? "Đang ôn nhẹ thẻ cũ" : "Ôn lại thẻ chưa nhớ"}
          </button>
          <p className="text-xs text-[#5c5952] dark:text-[#9c9890] tabular-nums no-justify">
            Đã nhớ rõ: {masteredInDeck} / {cards.length} thẻ
          </p>
        </div>
      </div>

      {orderedCards.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-[#d8d1c5] dark:border-[#323833] space-y-2 px-4">
          <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
            Bộ thẻ này hiện còn trống
          </p>
          <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
            {deckMode === "custom"
              ? "Trong Sổ tay hoặc Phòng học 1:1, bạn có thể bấm nút tạo thẻ Flashcard ở từng ghi chú."
              : "Hãy bấm lưu ở mục Từ điển hoặc chuyển sang bộ “Thuật ngữ”."}
          </p>
        </div>
      ) : (
        <div className="max-w-[600px] mx-auto space-y-6">
          {/* Interactive Flip Card */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? "Xem mặt trước thẻ" : "Lật xem giải nghĩa"}
              className="w-full min-h-[260px] sm:min-h-[320px] p-5 sm:p-10 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#b8b1a4] dark:hover:border-[#424943] transition-colors flex flex-col justify-between text-left cursor-pointer"
            >
              <div className="w-full flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890] pr-8">
                <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  {currentCard.kicker}
                </span>
                <span className="font-mono tabular-nums">
                  {safeIndex + 1} / {orderedCards.length}
                </span>
              </div>

              {!flipped ? (
                <div className="py-8 text-center space-y-3 w-full">
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                    {currentCard.frontTitle}
                  </h3>
                  {currentCard.frontHint && (
                    <p className="text-sm italic text-[#5c5952] dark:text-[#9c9890]">
                      {currentCard.frontHint}
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-4 space-y-4 w-full">
                  <p className="font-serif text-base sm:text-lg leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] whitespace-pre-wrap">
                    {currentCard.backMain}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#5c5952] dark:text-[#b4b0a8] pt-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
                    {currentCard.backSub}
                  </p>
                </div>
              )}

              <div className="w-full flex items-center justify-between gap-2 text-xs text-[#868178]">
                <span className="truncate">
                  {masteredIds.includes(currentCard.id) ? (
                    "Đã nhớ rõ"
                  ) : (
                    <>
                      <span className="sm:hidden">Chạm để lật</span>
                      <span className="hidden sm:inline">Chạm thẻ hoặc nhấn Space để lật</span>
                    </>
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#1f4a3c] dark:text-[#89bda8] font-medium whitespace-nowrap shrink-0">
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  {flipped ? "Mặt trước" : "Xem giải nghĩa"}
                </span>
              </div>
            </button>

            {currentCard.isCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustomCard(currentCard.id)}
                aria-label="Xóa thẻ tự tạo"
                className="absolute top-6 right-5 p-1.5 rounded-lg text-[#868178] hover:text-[#8b4531] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Gentle Recall Actions */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => handleMark(false)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs sm:text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                Cần xem lại<span className="hidden sm:inline"> (←)</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleMark(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                Đã nhớ rõ<span className="hidden sm:inline"> (→)</span>
              </span>
            </button>
          </div>
          <p className="text-center text-[11px] text-[#868178] hidden sm:block">
            Phím tắt trên Laptop: Space để lật thẻ · Mũi tên trái/phải để chuyển thẻ
          </p>
        </div>
      )}
    </div>
  );
}
