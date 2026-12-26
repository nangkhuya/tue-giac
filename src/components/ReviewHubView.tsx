import { useState } from "react";
import { CustomFlashcard, QuizAttempt, SuttaLesson } from "../types/dharma";
import { QuizView } from "./QuizView";
import { FlashcardsView } from "./FlashcardsView";
import { ConceptMapView } from "./ConceptMapView";
import { TimelineView } from "./TimelineView";

type ReviewTab = "quiz" | "flashcards" | "map" | "timeline";

interface ReviewHubViewProps {
  completedSuttaIds: string[];
  savedTermIds: string[];
  flashcardMasteredIds: string[];
  customCards: CustomFlashcard[];
  attempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
  onToggleMastered: (cardId: string, mastered: boolean) => void;
  onDeleteCustomCard: (cardId: string) => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onOpenGlossary: () => void;
}

export function ReviewHubView({
  completedSuttaIds,
  savedTermIds,
  flashcardMasteredIds,
  customCards,
  attempts,
  onRecordAttempt,
  onToggleMastered,
  onDeleteCustomCard,
  onOpenLesson,
  onOpenGlossary,
}: ReviewHubViewProps) {
  const [tab, setTab] = useState<ReviewTab>("quiz");

  return (
    <div className="pt-8 pb-20 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-6">
        <div className="space-y-2.5 max-w-[58ch]">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Ôn tập & Kết nối giáo lý
          </h1>
          <p className="text-[15px] text-[#5c5952] dark:text-[#a8a49c] leading-relaxed">
            Củng cố nhẹ nhàng qua bài trắc nghiệm tuần/tháng, thẻ ghi nhớ flashcards và sơ đồ trực quan nối các giáo lý cốt lõi.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Công cụ ôn tập"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start md:self-auto"
        >
          {(
            [
              ["quiz", "Trắc nghiệm"],
              ["flashcards", "Flashcards"],
              ["map", "Sơ đồ giáo lý"],
              ["timeline", "Dòng thời gian"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === id
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "quiz" ? (
        <QuizView
          completedSuttaIds={completedSuttaIds}
          attempts={attempts}
          onRecordAttempt={onRecordAttempt}
          onOpenLesson={onOpenLesson}
        />
      ) : tab === "flashcards" ? (
        <FlashcardsView
          savedTermIds={savedTermIds}
          masteredIds={flashcardMasteredIds}
          customCards={customCards}
          onToggleMastered={onToggleMastered}
          onDeleteCustomCard={onDeleteCustomCard}
        />
      ) : tab === "map" ? (
        <ConceptMapView
          onOpenLesson={onOpenLesson}
          onOpenGlossary={onOpenGlossary}
        />
      ) : (
        <TimelineView onOpenLesson={onOpenLesson} />
      )}
    </div>
  );
}
