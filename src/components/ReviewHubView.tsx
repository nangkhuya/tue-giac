import { useState } from "react";
import {
  CustomFlashcard,
  GlossaryTerm,
  QuizAttempt,
  SuttaLesson,
} from "../types/dharma";
import { QuizView } from "./QuizView";
import { FlashcardsView } from "./FlashcardsView";
import { ConceptMapView } from "./ConceptMapView";
import { TimelineView } from "./TimelineView";

type ReviewTab = "quiz" | "flashcards" | "map" | "timeline";

interface ReviewHubViewProps {
  completedSuttaIds: string[];
  savedTermIds: string[];
  customTerms?: GlossaryTerm[];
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
  customTerms = [],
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
    <div className="pt-5 sm:pt-7 pb-24 sm:pb-20 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-3.5">
        <div className="min-w-0">
          <h1 className="font-serif text-[23px] sm:text-[26px] font-semibold text-[#1e1d1a] dark:text-[#ece8e1] leading-tight">
            Ôn tập & Kết nối
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Công cụ ôn tập"
          className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start sm:self-auto max-w-full overflow-x-auto no-scrollbar shrink-0"
        >
          {(
            [
              ["quiz", "Trắc nghiệm"],
              ["flashcards", "Flashcards"],
              ["map", "Sơ đồ"],
              ["timeline", "Lịch sử"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          customTerms={customTerms}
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
        <TimelineView
          onOpenLesson={onOpenLesson}
          onOpenGlossary={onOpenGlossary}
        />
      )}
    </div>
  );
}
