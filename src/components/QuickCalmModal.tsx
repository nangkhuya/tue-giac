import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Wind, X } from "lucide-react";

interface QuickCalmModalProps {
  onClose: () => void;
  onLogDone?: () => void;
}

const TOTAL_SECONDS = 180; // 3 minutes

function getBreathPhase(secInCycle: number): {
  label: string;
  hint: string;
  scale: string;
} {
  if (secInCycle < 4) {
    return {
      label: "Thở vào chậm",
      hint: "Nhẹ nhàng hít vào bằng mũi...",
      scale: "scale-110",
    };
  }
  if (secInCycle < 8) {
    return {
      label: "Giữ êm một nhịp",
      hint: "Thả lỏng đôi vai và chân mày...",
      scale: "scale-110",
    };
  }
  return {
    label: "Thở ra dài",
    hint: "Buông nhẹ sự căng thẳng ra ngoài...",
    scale: "scale-95",
  };
}

export function QuickCalmModal({ onClose, onLogDone }: QuickCalmModalProps) {
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running || elapsed >= TOTAL_SECONDS) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= TOTAL_SECONDS) {
          setRunning(false);
          return TOTAL_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, elapsed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const remaining = TOTAL_SECONDS - elapsed;
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const done = elapsed >= TOTAL_SECONDS;
  const phase = getBreathPhase(elapsed % 14); // 4 in, 4 hold, 6 out

  const guideLine =
    elapsed < 60
      ? "Phút 1: Thả lỏng hàm, hai vai và bàn tay."
      : elapsed < 120
      ? "Phút 2: Gọi tên nhẹ cảm giác đang có — nóng, lo hay mệt."
      : "Phút 3: Tự nhắc mình 'Cảm giác này rồi cũng sẽ dịu đi.'";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-calm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-7 sm:p-8 space-y-7 shadow-2xl text-center"
      >
        <div className="flex items-start justify-between gap-3 text-left">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              <Wind className="w-3.5 h-3.5" />
              <span>Khoảng nghỉ 3 phút · Hạ nhiệt kịp thời</span>
            </p>
            <h2
              id="quick-calm-title"
              className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              Thở nhịp 4 · 4 · 6
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-lg text-[#5c5952] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Breathing visual ring */}
        <div className="py-4 flex flex-col items-center justify-center space-y-5">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <div
              className={`w-40 h-40 rounded-full border border-[#1f4a3c]/30 dark:border-[#89bda8]/30 bg-[#f4f7f5] dark:bg-[#1a221e] transition-transform duration-[4000ms] ease-in-out flex flex-col items-center justify-center ${
                done ? "scale-100" : running ? phase.scale : "scale-100"
              }`}
            >
              <span className="font-mono text-3xl font-medium text-[#1e1d1a] dark:text-[#ece8e1] tabular-nums">
                {mm}:{ss}
              </span>
              <span className="mt-1 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                {done ? "Hoàn tất nhẹ nhàng" : phase.label}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1]">
              {done
                ? "Bạn đã dành cho lòng mình một khoảng dừng thật quý."
                : phase.hint}
            </p>
            {!done && (
              <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                {guideLine}
              </p>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!done ? (
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-sm font-medium cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Tiếp tục</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onLogDone?.();
                onClose();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-sm font-medium cursor-pointer"
            >
              Xong & Quay lại nhẹ nhàng
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              setRunning(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Bắt đầu lại</span>
          </button>
        </div>
      </div>
    </div>
  );
}
