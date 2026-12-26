import { useEffect, useRef, useState } from "react";
import { Bell, Check, Pause, Play, RotateCcw, X } from "lucide-react";

interface MeditationBellModalProps {
  onClose: () => void;
  onLogSession?: (minutes: number) => void;
}

const PRESET_MINUTES = [5, 10, 15, 20] as const;

function playGentleBellSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Warm singing-bowl harmonic overtones with slow natural decay
    const partials = [
      { freq: 216, gain: 0.2, decay: 5.5 },
      { freq: 432, gain: 0.1, decay: 4.5 },
      { freq: 648, gain: 0.055, decay: 3.4 },
      { freq: 912, gain: 0.025, decay: 2.2 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(p.gain, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.1);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 6000);
  } catch {
    // Audio playback unavailable on device; timer still works silently
  }
}

export function MeditationBellModal({
  onClose,
  onLogSession,
}: MeditationBellModalProps) {
  const [minutes, setMinutes] = useState<number>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(5 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [midBell, setMidBell] = useState(false);
  const [logged, setLogged] = useState(false);
  const midRungRef = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!running) return;
    const totalSec = minutes * 60;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (midBell && !midRungRef.current && prev <= Math.floor(totalSec / 2) + 1) {
          midRungRef.current = true;
          playGentleBellSound();
        }
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          playGentleBellSound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, minutes, midBell]);

  const handleSelectMinutes = (m: number) => {
    setRunning(false);
    setFinished(false);
    setLogged(false);
    midRungRef.current = false;
    setMinutes(m);
    setSecondsLeft(m * 60);
  };

  const handleToggleRun = () => {
    if (finished) {
      handleSelectMinutes(minutes);
      playGentleBellSound();
      setRunning(true);
      return;
    }
    if (!running && secondsLeft === minutes * 60) {
      playGentleBellSound();
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    setFinished(false);
    setLogged(false);
    midRungRef.current = false;
    setSecondsLeft(minutes * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progressPct = ((minutes * 60 - secondsLeft) / (minutes * 60)) * 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="meditation-bell-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 sm:p-7 space-y-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
              <Bell className="w-3.5 h-3.5" />
              <span>Hẹn giờ ngồi yên</span>
            </p>
            <h2
              id="meditation-bell-title"
              className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              Chuông chánh niệm nhẹ nhàng
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chuông"
            className="p-1.5 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Presets */}
        <div className="grid grid-cols-4 gap-2">
          {PRESET_MINUTES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectMinutes(m)}
              className={`py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                minutes === m
                  ? "border-[#1f4a3c] bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#5c5952] dark:text-[#a8a49c]"
              }`}
            >
              {m} phút
            </button>
          ))}
        </div>

        {/* Serene countdown circle */}
        <div className="py-4 flex flex-col items-center justify-center space-y-4">
          <div className="relative w-44 h-44 rounded-full flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                strokeWidth="3"
                className="stroke-[#e4dfd6] dark:stroke-[#2a2f2b]"
              />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 54}
                strokeDashoffset={2 * Math.PI * 54 * (1 - progressPct / 100)}
                className="stroke-[#1f4a3c] dark:stroke-[#89bda8] transition-all duration-700"
              />
            </svg>
            <div className="text-center space-y-1">
              <p className="font-mono text-3xl font-medium tabular-nums text-[#1e1d1a] dark:text-[#ece8e1] no-justify">
                {mm}:{ss}
              </p>
              <p className="text-[11px] text-[#5c5952] dark:text-[#9c9890] no-justify">
                {finished
                  ? "Đã trọn khoảng lặng"
                  : running
                  ? "Ngồi yên, thở tự nhiên"
                  : "Sẵn sàng khi bạn muốn"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5c5952] dark:text-[#a8a49c]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={midBell}
                onChange={(e) => setMidBell(e.target.checked)}
                className="accent-[#1f4a3c]"
              />
              <span>Chuông nhắc giữa giờ</span>
            </label>
            <button
              type="button"
              onClick={playGentleBellSound}
              className="text-[#8a6a33] dark:text-[#c9a96e] hover:underline cursor-pointer"
            >
              Thử tiếng chuông
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleRun}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] text-[#faf8f4] text-sm font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>
              {finished ? "Ngồi lại" : running ? "Tạm dừng" : "Bắt đầu"}
            </span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Đặt lại đồng hồ"
            className="p-2.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#5c5952] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {finished && onLogSession && (
          <div className="pt-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b] text-center">
            {logged ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] no-justify">
                <Check className="w-3.5 h-3.5" />
                <span>Đã ghi nhẹ vào Sổ tay hôm nay</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onLogSession(minutes);
                  setLogged(true);
                }}
                className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
              >
                Lưu khoảng lặng {minutes} phút này vào Sổ tay
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
