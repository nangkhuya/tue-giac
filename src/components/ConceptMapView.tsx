import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  CONCEPT_EDGES,
  CONCEPT_NODES,
  ConceptCluster,
  ConceptNode,
} from "../data/conceptMap";
import { SUTTA_LESSONS } from "../data/suttas";
import { SuttaLesson } from "../types/dharma";

interface ConceptMapViewProps {
  onOpenLesson: (lesson: SuttaLesson) => void;
  onOpenGlossary: () => void;
}

const CLUSTER_TABS: { id: ConceptCluster; label: string }[] = [
  { id: "all", label: "Toàn bộ mạng lưới" },
  { id: "mind", label: "Tâm & Hiểu khổ" },
  { id: "laws", label: "Quy luật tự nhiên" },
  { id: "path", label: "Con đường thực hành" },
  { id: "heritage", label: "Đại thừa · Thiền · Việt Nam" },
];

export function ConceptMapView({
  onOpenLesson,
  onOpenGlossary,
}: ConceptMapViewProps) {
  const [cluster, setCluster] = useState<ConceptCluster>("all");
  const [selectedId, setSelectedId] = useState<string>("sati");

  const selectedNode: ConceptNode =
    CONCEPT_NODES.find((n) => n.id === selectedId) || CONCEPT_NODES[0];

  const connectedIds = useMemo(() => {
    const set = new Set<string>([selectedId]);
    CONCEPT_EDGES.forEach((e) => {
      if (e.from === selectedId) set.add(e.to);
      if (e.to === selectedId) set.add(e.from);
    });
    return set;
  }, [selectedId]);

  const relatedEdges = useMemo(
    () =>
      CONCEPT_EDGES.filter(
        (e) => e.from === selectedId || e.to === selectedId
      ),
    [selectedId]
  );

  const relatedLesson = selectedNode.relatedSuttaId
    ? SUTTA_LESSONS.find((s) => s.id === selectedNode.relatedSuttaId)
    : undefined;

  const isNodeHighlighted = (node: ConceptNode) => {
    if (cluster !== "all" && node.cluster !== cluster) return false;
    return connectedIds.has(node.id);
  };

  return (
    <div className="space-y-6">
      {/* Cluster Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#5c5952] dark:text-[#a8a49c] max-w-[54ch]">
          Bấm vào một khái niệm trên sơ đồ để thấy nó nối kết thế nào với các giáo lý khác và gợi ý thực hành tương ứng.
        </p>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622]">
          {CLUSTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCluster(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cluster === tab.id
                  ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                  : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Zone Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SVG Stage */}
        <div className="lg:col-span-8 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-3 sm:p-5 overflow-x-auto">
          <div className="min-w-[640px] relative">
            <svg
              viewBox="0 0 1000 740"
              className="w-full h-auto block"
              role="img"
              aria-label="Sơ đồ trực quan kết nối các giáo lý cốt lõi và dòng truyền thừa"
            >
              {/* Soft horizontal guide bands */}
              <text
                x="24"
                y="42"
                className="fill-[#8a6a33] dark:fill-[#c9a96e] text-[13px] font-medium"
              >
                01. Cơ chế tâm & nỗi khổ
              </text>
              <line
                x1="24"
                y1="215"
                x2="976"
                y2="215"
                className="stroke-[#e4dfd6] dark:stroke-[#2a2f2b]"
                strokeDasharray="4 6"
              />
              <text
                x="24"
                y="246"
                className="fill-[#8a6a33] dark:fill-[#c9a96e] text-[13px] font-medium"
              >
                02. Quy luật vận hành tự nhiên
              </text>
              <line
                x1="24"
                y1="388"
                x2="976"
                y2="388"
                className="stroke-[#e4dfd6] dark:stroke-[#2a2f2b]"
                strokeDasharray="4 6"
              />
              <text
                x="24"
                y="418"
                className="fill-[#1f4a3c] dark:fill-[#89bda8] text-[13px] font-medium"
              >
                03. Con đường thực hành chuyển hóa
              </text>
              <line
                x1="24"
                y1="562"
                x2="976"
                y2="562"
                className="stroke-[#e4dfd6] dark:stroke-[#2a2f2b]"
                strokeDasharray="4 6"
              />
              <text
                x="24"
                y="592"
                className="fill-[#8a6a33] dark:fill-[#c9a96e] text-[13px] font-medium"
              >
                04. Phát triển Đại thừa · Thiền tông · Việt Nam
              </text>

              {/* Edges */}
              {CONCEPT_EDGES.map((edge, idx) => {
                const from = CONCEPT_NODES.find((n) => n.id === edge.from);
                const to = CONCEPT_NODES.find((n) => n.id === edge.to);
                if (!from || !to) return null;

                const isActive =
                  edge.from === selectedId || edge.to === selectedId;
                return (
                  <g key={idx}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      className={
                        isActive
                          ? "stroke-[#1f4a3c] dark:stroke-[#89bda8]"
                          : "stroke-[#dcd6cb] dark:stroke-[#303631]"
                      }
                      strokeWidth={isActive ? 2.2 : 1.2}
                      strokeOpacity={isActive ? 0.9 : 0.65}
                    />
                  </g>
                );
              })}

              {/* Nodes */}
              {CONCEPT_NODES.map((node) => {
                const isSelected = node.id === selectedId;
                const active = isNodeHighlighted(node);
                const boxW = 166;
                const boxH = 62;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x - boxW / 2}, ${node.y - boxH / 2})`}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer transition-opacity duration-200"
                    style={{ opacity: active ? 1 : 0.35 }}
                    role="button"
                    tabIndex={0}
                    aria-label={node.label}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(node.id);
                      }
                    }}
                  >
                    <rect
                      width={boxW}
                      height={boxH}
                      rx={10}
                      className={
                        isSelected
                          ? "fill-[#1f4a3c] dark:fill-[#2f6b57] stroke-[#1f4a3c] dark:stroke-[#89bda8]"
                          : "fill-[#faf8f4] dark:fill-[#232824] stroke-[#d6cfc2] dark:stroke-[#383f3a]"
                      }
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      x={boxW / 2}
                      y={27}
                      textAnchor="middle"
                      className={`text-[15px] font-semibold font-serif ${
                        isSelected
                          ? "fill-[#faf8f4]"
                          : "fill-[#1e1d1a] dark:fill-[#ece8e1]"
                      }`}
                    >
                      {node.label}
                    </text>
                    <text
                      x={boxW / 2}
                      y={46}
                      textAnchor="middle"
                      className={`text-[11px] italic ${
                        isSelected
                          ? "fill-[#d8e7e0]"
                          : "fill-[#5c5952] dark:fill-[#9c9890]"
                      }`}
                    >
                      {node.subLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Detail & Concept Deck */}
        <aside className="lg:col-span-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-6 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e] font-medium">
              {selectedNode.cluster === "mind"
                ? "Tâm & Hiểu khổ"
                : selectedNode.cluster === "laws"
                ? "Quy luật tự nhiên"
                : "Con đường thực hành"}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {selectedNode.label}
            </h3>
            <p className="text-xs italic text-[#5c5952] dark:text-[#9c9890]">
              Thuật ngữ gốc: {selectedNode.subLabel}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
            {selectedNode.summary}
          </p>

          <div className="p-4 rounded-lg bg-[#f2efe9] dark:bg-[#202622] space-y-1">
            <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              Ứng dụng nhanh trong ngày
            </p>
            <p className="text-sm leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
              {selectedNode.practicalTip}
            </p>
          </div>

          {relatedEdges.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
              <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
                Liên kết trực tiếp:
              </p>
              <div className="space-y-1.5">
                {relatedEdges.map((e, i) => {
                  const otherId = e.from === selectedId ? e.to : e.from;
                  const other = CONCEPT_NODES.find((n) => n.id === otherId);
                  if (!other) return null;
                  const direction =
                    e.from === selectedId
                      ? `→ ${e.label} ${other.label}`
                      : `← ${other.label} (${e.label})`;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedId(other.id)}
                      className="block w-full text-left text-xs text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 py-0.5 cursor-pointer"
                    >
                      {direction}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex flex-col gap-2">
            {relatedLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(relatedLesson)}
                className="inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium hover:bg-[#183a2f] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  Đọc bài: {relatedLesson.title}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 ml-2" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGlossary}
              className="px-4 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              Tra cứu chi tiết trong Từ điển
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
