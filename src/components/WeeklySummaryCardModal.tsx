import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Image as ImageIcon, X } from "lucide-react";
import { UserProgress } from "../types/dharma";

interface WeeklySummaryCardModalProps {
  progress: UserProgress;
  onClose: () => void;
}

type CardTheme = "ivory" | "sepia" | "forest";

const CARD_THEMES: Record<
  CardTheme,
  {
    label: string;
    bg: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    accent: string;
  }
> = {
  ivory: {
    label: "Giấy ngà",
    bg: "#faf8f4",
    surface: "#f2efe9",
    border: "#d8d0c2",
    text: "#1e1d1a",
    muted: "#5c5952",
    accent: "#1f4a3c",
  },
  sepia: {
    label: "Giấy ấm",
    bg: "#f3e9d2",
    surface: "#eadcc0",
    border: "#cbb995",
    text: "#2c2214",
    muted: "#6d5b42",
    accent: "#8a5a1e",
  },
  forest: {
    label: "Xanh rừng",
    bg: "#1b362d",
    surface: "#234439",
    border: "#3f695a",
    text: "#f4efe6",
    muted: "#b9c8c0",
    accent: "#d4b47c",
  },
};

export function WeeklySummaryCardModal({
  progress,
  onClose,
}: WeeklySummaryCardModalProps) {
  const [theme, setTheme] = useState<CardTheme>("ivory");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stats = useMemo(() => {
    const now = Date.now();
    const cutoff = now - 7 * 86_400_000;
    const recent = progress.journalEntries.filter((e) => {
      const t = Date.parse(e.date);
      return Number.isFinite(t) && t >= cutoff;
    });
    const bellSessions = recent.filter(
      (e) => e.id.startsWith("bell-") || e.tag === "Ngồi yên"
    );
    const bellMinutes = bellSessions.reduce((sum, e) => {
      const match = e.title.match(/(\d+)\s*phút/);
      return sum + (match ? Number(match[1]) : 5);
    }, 0);

    const end = new Date(now);
    const start = new Date(cutoff);
    const fmt = (d: Date) =>
      `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;

    return {
      dateRange: `${fmt(start)} – ${fmt(end)}/${end.getFullYear()}`,
      notesCount: recent.length,
      lessonsLogged: recent.filter((e) => e.type === "lesson").length,
      quotesSaved: recent.filter((e) => e.type === "quote").length,
      bellCount: bellSessions.length,
      bellMinutes,
      totalCompleted: progress.completedSuttaIds.length,
    };
  }, [progress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const t = CARD_THEMES[theme];
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle double frame
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.lineWidth = 1;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Header
    ctx.textAlign = "center";
    ctx.fillStyle = t.accent;
    ctx.font = '500 42px "Noto Serif Tibetan", "Lora", serif';
    ctx.fillText("༄༅", W / 2, 165);

    ctx.fillStyle = t.muted;
    ctx.font = '600 22px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText("TUỆ GIÁC · NHỊP HỌC 7 NGÀY QUA", W / 2, 220);

    ctx.fillStyle = t.text;
    ctx.font = '600 50px "Lora", Georgia, serif';
    ctx.fillText("Một tuần đi thật nhẹ", W / 2, 300);

    ctx.fillStyle = t.muted;
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.fillText(stats.dateRange, W / 2, 352);

    // 2x2 quiet stat cards
    const cards = [
      { label: "Trang ghi chép", value: String(stats.notesCount) },
      { label: "Bài kinh ghi nhận", value: String(stats.lessonsLogged) },
      { label: "Phiên ngồi yên", value: `${stats.bellCount} (${stats.bellMinutes}p)` },
      { label: "Trích dẫn đã lưu", value: String(stats.quotesSaved) },
    ];

    const startX = 140;
    const startY = 420;
    const cardW = 376;
    const cardH = 176;
    const gap = 48;

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);

      ctx.fillStyle = t.surface;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 20);
      ctx.fill();

      ctx.strokeStyle = t.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = t.accent;
      ctx.font = '600 54px "Lora", Georgia, serif';
      ctx.fillText(c.value, x + cardW / 2, y + 88);

      ctx.fillStyle = t.muted;
      ctx.font = '500 23px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(c.label, x + cardW / 2, y + 136);
    });

    // Gentle closing message (non-guilt, non-streak)
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 70, 868);
    ctx.lineTo(W / 2 + 70, 868);
    ctx.stroke();

    ctx.fillStyle = t.text;
    ctx.font = 'italic 500 28px "Lora", Georgia, serif';
    ctx.fillText(
      "“Không cần đi nhanh, chỉ cần mỗi bước đều bình yên.”",
      W / 2,
      928
    );

    ctx.fillStyle = t.muted;
    ctx.font = '400 21px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(
      `Đã đồng hành ${stats.totalCompleted} bài kinh · Không chấm điểm, không áp lực`,
      W / 2,
      978
    );
  }, [stats, theme]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tue-giac-tom-tat-tuan-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="weekly-card-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-5 sm:p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Thẻ tóm tắt tuần</span>
            </p>
            <h2
              id="weekly-card-title"
              className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              Nhìn lại 7 ngày qua nhẹ nhàng
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thẻ tóm tắt tuần"
            className="p-1.5 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#e4dfd6] dark:border-[#2a2f2b] aspect-square bg-[#f2efe9]">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 sm:gap-1.5 min-w-0 overflow-x-auto no-scrollbar">
            {(["ivory", "sepia", "forest"] as CardTheme[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTheme(k)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  theme === k
                    ? "border-[#1f4a3c] bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                    : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#5c5952] dark:text-[#a8a49c]"
                }`}
              >
                {CARD_THEMES[k].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Tải PNG</span>
            <span className="hidden sm:inline">Tải ảnh PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
