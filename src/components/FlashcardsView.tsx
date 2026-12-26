import { useMemo, useState } from "react";
import { Check, RotateCcw, RefreshCw } from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";

interface FlashcardItem {
  id: string;
  kicker: string;
  frontTitle: string;
  frontHint?: string;
  backMain: string;
  backSub: string;
}

interface FlashcardsViewProps {
  savedTermIds: string[];
  masteredIds: string[];
  onToggleMastered: (cardId: string, mastered: boolean) => void;
}

type DeckMode = "saved" | "terms" | "suttas";

export function FlashcardsView({
  savedTermIds,
  masteredIds,
  onToggleMastered,
}: FlashcardsViewProps) {
  const [deckMode, setDeckMode] = useState<DeckMode>("terms");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards: FlashcardItem[] = useMemo(() => {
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
        ? GLOSSARY_TERMS.filter((t) => savedTermIds.includes(t.id))
        : GLOSSARY_TERMS;

    return base.map((t) => ({
      id: `term-${t.id}`,
      kicker: t.category,
      frontTitle: t.termVi,
      frontHint: [t.pali, t.hanViet].filter(Boolean).join(" · "),
      backMain: t.shortDef,
      backSub: `Ví dụ: ${t.dailyExample}`,
    }));
  }, [deckMode, savedTermIds]);

  const safeIndex = cards.length > 0 ? index % cards.length : 0;
  const currentCard = cards[safeIndex];
  const masteredInDeck = cards.filter((c) => masteredIds.includes(c.id)).length;

  const switchDeck = (mode: DeckMode) => {
    setDeckMode(mode);
    setIndex(0);
    setFlipped(false);
  };

  const handleMark = (mastered: boolean) => {
    if (!currentCard) return;
    onToggleMastered(currentCard.id, mastered);
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  };

  return (
    <div className="space-y-8">
      {/* Deck selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start">
          {(
            [
              ["terms", `Thuật ngữ (${GLOSSARY_TERMS.length})`],
              ["saved", `Đã lưu (${savedTermIds.length})`],
              ["suttas", `Ý chính kinh (${SUTTA_LESSONS.length})`],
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

        <p className="text-xs text-[#5c5952] dark:text-[#9c9890] tabular-nums">
          Đã nhớ rõ: {masteredInDeck} / {cards.length} thẻ
        </p>
      </div>

      {cards.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-dashed border-[#d8d1c5] dark:border-[#323833] space-y-2">
          <p className="font-serif text-lg text-[#1e1d1a] dark:text-[#ece8e1]">
            Bộ thẻ này hiện còn trống
          </p>
          <p className="text-sm text-[#5c5952] dark:text-[#a8a49c]">
            Hãy bấm biểu tượng lưu ở mục Từ điển hoặc chuyển sang bộ “Thuật ngữ”.
          </p>
        </div>
      ) : (
        <div className="max-w-[600px] mx-auto space-y-6">
          {/* Interactive Flip Card */}
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? "Xem mặt trước thẻ" : "Lật xem giải nghĩa"}
            className="w-full min-h-[290px] sm:min-h-[320px] p-8 sm:p-10 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] hover:border-[#b8b1a4] dark:hover:border-[#424943] transition-colors flex flex-col justify-between text-left cursor-pointer"
          >
            <div className="w-full flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
              <span className="font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                {currentCard.kicker}
              </span>
              <span className="font-mono tabular-nums">
                {safeIndex + 1} / {cards.length}
              </span>
            </div>

            {!flipped ? (
              <div className="py-8 text-center space-y-3 w-full">
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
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
                <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
                  {currentCard.backMain}
                </p>
                <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#b4b0a8] pt-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
                  {currentCard.backSub}
                </p>
              </div>
            )}

            <div className="w-full flex items-center justify-between text-xs text-[#868178]">
              <span>
                {masteredIds.includes(currentCard.id)
                  ? "Đã đánh dấu nhớ rõ"
                  : "Chạm vào thẻ để lật"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#1f4a3c] dark:text-[#89bda8] font-medium">
                <RefreshCw className="w-3.5 h-3.5" />
                {flipped ? "Mặt trước" : "Xem giải nghĩa"}
              </span>
            </div>
          </button>

          {/* Gentle Recall Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handleMark(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Cần xem lại</span>
            </button>
            <button
              type="button"
              onClick={() => handleMark(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Đã nhớ rõ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
