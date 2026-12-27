import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, History, Info } from "lucide-react";
import { TIMELINE_CONFIDENCE } from "../data/academicSources";
import { SUTTA_LESSONS } from "../data/suttas";
import {
  EVIDENCE_LABELS,
  TIMELINE_EVENTS,
  TimelineRegion,
} from "../data/timeline";
import { SuttaLesson } from "../types/dharma";

interface TimelineViewProps {
  onOpenLesson: (lesson: SuttaLesson) => void;
  onOpenGlossary?: () => void;
}

export function TimelineView({
  onOpenLesson,
  onOpenGlossary,
}: TimelineViewProps) {
  const [region, setRegion] = useState<TimelineRegion>("all");

  const visibleEvents = useMemo(() => {
    if (region === "all") return TIMELINE_EVENTS;
    return TIMELINE_EVENTS.filter((e) => e.region === region);
  }, [region]);

  const badgeTone = (kind: keyof typeof EVIDENCE_LABELS) => {
    if (kind === "historical") {
      return "text-[#1f4a3c] dark:text-[#89bda8] bg-[#f4f7f5] dark:bg-[#1a221e] border-[#1f4a3c]/25";
    }
    if (kind === "scholarly") {
      return "text-[#4a5a6a] dark:text-[#9cb1c4] bg-[#eef2f5] dark:bg-[#1c2228] border-[#4a5a6a]/25";
    }
    return "text-[#8a6a33] dark:text-[#c9a96e] bg-[#f8f3e3] dark:bg-[#272318] border-[#8a6a33]/30";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-[60ch]">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
            <History className="w-3.5 h-3.5" />
            <span>Dòng thời gian lịch sử</span>
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start max-w-full overflow-x-auto no-scrollbar">
          {(
            [
              ["all", "Tất cả"],
              ["india", "Ấn Độ & Đông Á"],
              ["vietnam", "Việt Nam"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRegion(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                region === id
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-2 text-[11px] text-[#5c5952] dark:text-[#a8a49c] p-3.5 rounded-xl bg-[#f2efe9]/60 dark:bg-[#222522] border border-[#e4dfd6] dark:border-[#2e322e]">
        <div className="flex flex-wrap items-center gap-3">
          <Info className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e] shrink-0" />
          <span className="no-justify">Độ tin cậy sử liệu:</span>
          {(["historical", "scholarly", "tradition"] as const).map((k) => (
            <span
              key={k}
              className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeTone(k)}`}
            >
              {EVIDENCE_LABELS[k]}
            </span>
          ))}
        </div>
        <p className="italic text-[11px] text-[#5c5952] dark:text-[#9c9890] no-justify">
          Tỷ lệ % ghi bên dưới là ước lượng mức độ đồng thuận của nghiên cứu học thuật hiện đại, không phải xác suất toán học tuyệt đối.
        </p>
      </div>

      {/* Chronological vertical timeline */}
      <ol className="relative border-l border-[#d8d1c4] dark:border-[#343b35] ml-3 space-y-7 pl-6 sm:pl-8">
        {visibleEvents.map((ev) => {
          const linkedLesson = ev.relatedSuttaId
            ? SUTTA_LESSONS.find((l) => l.id === ev.relatedSuttaId)
            : undefined;
          const conf = TIMELINE_CONFIDENCE[ev.id];
          return (
            <li key={ev.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-3 h-3 rounded-full border-2 border-[#faf8f4] dark:border-[#1d1f1d] ${
                  ev.region === "vietnam"
                    ? "bg-[#8a6a33] dark:bg-[#c9a96e]"
                    : "bg-[#1f4a3c] dark:bg-[#89bda8]"
                }`}
              />

              <article className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#242724] border border-[#e4dfd6] dark:border-[#323632] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#8a6a33] dark:text-[#c9a96e]">
                    {ev.era}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {conf && (
                      <span
                        title={conf.note}
                        className="px-2 py-0.5 rounded border text-[11px] font-mono tabular-nums font-medium border-[#e4dfd6] dark:border-[#3a3f3a] bg-[#faf8f4] dark:bg-[#1d1f1d] text-[#1e1d1a] dark:text-[#d6d1c7]"
                      >
                        ~{conf.pct}% đồng thuận
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-medium ${badgeTone(
                        ev.evidence
                      )}`}
                    >
                      {EVIDENCE_LABELS[ev.evidence]}
                    </span>
                  </div>
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1e1d1a] dark:text-[#d6d1c7]">
                  {ev.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#2b2926] dark:text-[#c7c2b8]">
                  {ev.summary}
                </p>

                <p className="text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c] border-l-2 border-[#d8d1c4] dark:border-[#3a423b] pl-3">
                  {ev.significance}
                </p>

                {conf && (
                  <p className="text-[11px] leading-relaxed text-[#5c5952] dark:text-[#9c9890]">
                    <span className="font-medium text-[#1e1d1a] dark:text-[#d6d1c7]">
                      Cơ sở ước lượng (~{conf.pct}%):
                    </span>{" "}
                    {conf.note}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ece3] dark:border-[#2e322e]">
                  <p className="text-[11px] italic text-[#5c5952] dark:text-[#9c9890] no-justify">
                    Nguồn: {ev.sourceNote}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    {onOpenGlossary && (
                      <button
                        type="button"
                        onClick={onOpenGlossary}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Tra Từ điển</span>
                      </button>
                    )}
                    {linkedLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(linkedLesson)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer max-w-full min-w-0"
                      >
                        <span className="truncate">Đọc bài: {linkedLesson.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
