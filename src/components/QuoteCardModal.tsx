import { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, X } from "lucide-react";

interface QuoteCardModalProps {
  quote: string;
  sourceTitle: string;
  refCode?: string;
  onClose: () => void;
}

type CardTheme = "ivory" | "sepia" | "forest";

const CARD_THEMES: Record<
  CardTheme,
  { label: string; bg: string; border: string; text: string; muted: string; accent: string }
> = {
  ivory: {
    label: "Giấy ngà",
    bg: "#faf8f4",
    border: "#d8d0c2",
    text: "#1e1d1a",
    muted: "#5c5952",
    accent: "#8a6a33",
  },
  sepia: {
    label: "Giấy ấm",
    bg: "#f3e9d2",
    border: "#cbb995",
    text: "#2c2214",
    muted: "#6d5b42",
    accent: "#8a5a1e",
  },
  forest: {
    label: "Xanh rừng",
    bg: "#1b362d",
    border: "#3f695a",
    text: "#f4efe6",
    muted: "#b9c8c0",
    accent: "#d4b47c",
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function QuoteCardModal({
  quote,
  sourceTitle,
  refCode,
  onClose,
}: QuoteCardModalProps) {
  const [theme, setTheme] = useState<CardTheme>("ivory");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Subtle double border frame
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.lineWidth = 1;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Top ornament & brand mark
    ctx.fillStyle = t.accent;
    ctx.textAlign = "center";
    ctx.font = '500 44px "Noto Serif Tibetan", "Noto Serif", serif';
    ctx.fillText("༄༅", W / 2, 168);

    ctx.font = '600 22px "Inter", system-ui, sans-serif';
    ctx.fillStyle = t.muted;
    ctx.fillText("TUỆ GIÁC · GHI CHÉP TỈNH THỨC", W / 2, 222);

    // Quote text wrapped cleanly
    const cleanQuote = quote.replace(/^[“"]+|[”"]+$/g, "").trim();
    const fontSize = cleanQuote.length > 260 ? 36 : cleanQuote.length > 150 ? 44 : 50;
    const lineHeight = fontSize * 1.56;
    ctx.font = `italic 500 ${fontSize}px "Noto Serif", Georgia, serif`;
    ctx.fillStyle = t.text;
    const maxTextW = W - 220;
    const lines = wrapText(ctx, `“${cleanQuote}”`, maxTextW).slice(0, 11);
    const totalH = lines.length * lineHeight;
    let y = (H - totalH) / 2 + 12;

    for (const ln of lines) {
      ctx.fillText(ln, W / 2, y);
      y += lineHeight;
    }

    // Bottom subtle divider + citation
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 56, H - 235);
    ctx.lineTo(W / 2 + 56, H - 235);
    ctx.stroke();

    ctx.font = '600 28px "Noto Serif", Georgia, serif';
    ctx.fillStyle = t.text;
    const titleLine = sourceTitle.length > 52 ? sourceTitle.slice(0, 50) + "…" : sourceTitle;
    ctx.fillText(titleLine, W / 2, H - 178);

    if (refCode) {
      ctx.font = '500 22px "Inter", monospace';
      ctx.fillStyle = t.muted;
      ctx.fillText(refCode, W / 2, H - 134);
    }
  }, [quote, sourceTitle, refCode, theme]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tue-giac-${(refCode || "trich-dan").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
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
        aria-labelledby="quote-card-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-5 sm:p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Thẻ ảnh câu kinh</span>
            </p>
            <h2
              id="quote-card-title"
              className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              Lưu hoặc gửi tặng nhẹ nhàng
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thẻ ảnh"
            className="p-1.5 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#e4dfd6] dark:border-[#2a2f2b] aspect-square bg-[#f2efe9]">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1.5 w-full sm:w-auto">
            {(["ivory", "sepia", "forest"] as CardTheme[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setTheme(k)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium text-center transition-colors cursor-pointer whitespace-nowrap ${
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
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Tải ảnh PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
