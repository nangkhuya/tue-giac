import { useEffect, useRef, useState } from "react";
import {
  Headphones,
  Heart,
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Timer,
  X,
} from "lucide-react";
import { SuttaLesson } from "../types/dharma";
import {
  isBrowserSpeechSupported,
  pauseBrowserSpeech,
  resumeBrowserSpeech,
  speakWithBrowser,
  stopBrowserSpeech,
} from "../utils/browserSpeech";

interface PodcastPlayerBarProps {
  playlist: SuttaLesson[];
  startIndex: number;
  favoriteIds?: string[];
  hasBottomNav?: boolean;
  onToggleFavorite?: (lessonId: string) => void;
  onClose: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
}

type VoiceId = "Kore" | "Charon" | "Zephyr";

export function PodcastPlayerBar({
  playlist,
  startIndex,
  favoriteIds = [],
  hasBottomNav = false,
  onToggleFavorite,
  onClose,
  onOpenLesson,
}: PodcastPlayerBarProps) {
  const [index, setIndex] = useState(startIndex);
  const [voice, setVoice] = useState<VoiceId>("Charon");
  const [rate, setRate] = useState(0.95);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usingBrowser, setUsingBrowser] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<0 | 10 | 20 | 30>(0);
  const [sleepLeftSec, setSleepLeftSec] = useState<number>(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const mountedRef = useRef(true);

  const current = playlist[index] ?? playlist[0];

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    stopBrowserSpeech();
    setUsingBrowser(false);
    setPlaying(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      stopBrowserSpeech();
      cacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      cacheRef.current.clear();
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  useEffect(() => {
    if (sleepMinutes === 0) {
      setSleepLeftSec(0);
      return;
    }
    setSleepLeftSec(sleepMinutes * 60);
  }, [sleepMinutes]);

  useEffect(() => {
    if (!playing || sleepLeftSec <= 0) return;
    const id = window.setInterval(() => {
      setSleepLeftSec((prev) => {
        if (prev <= 1) {
          stopAudio();
          setSleepMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, sleepLeftSec]);

  const loadAndPlay = async (targetIdx: number, selectedVoice: VoiceId) => {
    const lesson = playlist[targetIdx];
    if (!lesson) return;
    stopAudio();
    setError(null);

    const key = `${lesson.id}:${selectedVoice}`;
    const existingUrl = cacheRef.current.get(key);
    const playFromUrl = async (url: string) => {
      if (!mountedRef.current) return;
      const audio = new Audio(url);
      audio.playbackRate = rate;
      audioRef.current = audio;
      audio.onended = () => {
        if (!mountedRef.current) return;
        if (targetIdx < playlist.length - 1) {
          const nextIdx = targetIdx + 1;
          setIndex(nextIdx);
          void loadAndPlay(nextIdx, selectedVoice);
        } else {
          setPlaying(false);
        }
      };
      audio.onerror = () => {
        if (!mountedRef.current) return;
        setPlaying(false);
        setError("Không phát được âm thanh lúc này.");
      };
      setPlaying(true);
      await audio.play().catch(() => {
        if (mountedRef.current) setPlaying(false);
      });
    };

    if (existingUrl) {
      await playFromUrl(existingUrl);
      return;
    }

    setLoading(true);
    const text = `${lesson.title}. ${lesson.summary} Lời kinh: ${lesson.excerptVi} Một ý mang theo: ${lesson.keyTakeaways[0]}`;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: selectedVoice }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        if (mountedRef.current) {
          setError(data.error || "Chưa tạo được giọng đọc cho bài này.");
        }
        return;
      }
      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
      const url = URL.createObjectURL(blob);
      cacheRef.current.set(key, url);
      await playFromUrl(url);
    } catch {
      if (mountedRef.current) {
        setError("Mất kết nối khi tải giọng đọc. Bạn kiểm tra mạng nhé.");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const playWithBrowserSpeech = (targetIdx: number) => {
    const lesson = playlist[targetIdx];
    if (!lesson) return;
    stopAudio();
    setError(null);
    setUsingBrowser(true);
    setPlaying(true);
    const text = `${lesson.title}. ${lesson.summary} Lời kinh: ${lesson.excerptVi} Một ý mang theo: ${lesson.keyTakeaways[0]}`;
    speakWithBrowser(text, {
      rate,
      onEnd: () => {
        if (!mountedRef.current) return;
        if (targetIdx < playlist.length - 1) {
          const nextIdx = targetIdx + 1;
          setIndex(nextIdx);
          playWithBrowserSpeech(nextIdx);
        } else {
          setUsingBrowser(false);
          setPlaying(false);
        }
      },
      onError: (msg) => {
        if (!mountedRef.current) return;
        setUsingBrowser(false);
        setPlaying(false);
        setError(msg);
      },
    });
  };

  useEffect(() => {
    setIndex(startIndex);
    void loadAndPlay(startIndex, voice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startIndex]);

  const togglePlayPause = () => {
    if (usingBrowser) {
      if (playing) {
        pauseBrowserSpeech();
        setPlaying(false);
      } else {
        resumeBrowserSpeech();
        setPlaying(true);
      }
      return;
    }
    if (audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        void audioRef.current.play().then(() => setPlaying(true));
      }
    } else {
      void loadAndPlay(index, voice);
    }
  };

  const handleStep = (delta: number) => {
    const nextIdx = (index + delta + playlist.length) % playlist.length;
    setIndex(nextIdx);
    if (usingBrowser) {
      playWithBrowserSpeech(nextIdx);
    } else {
      void loadAndPlay(nextIdx, voice);
    }
  };

  if (!current) return null;

  return (
    <div
      role="region"
      aria-label="Trình nghe nối tiếp kinh điển"
      className={`fixed right-0 z-40 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4]/95 dark:bg-[#161816]/95 backdrop-blur-md shadow-lg ${
        hasBottomNav
          ? "left-0 md:left-16 bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0"
          : "left-0 bottom-0 pb-[env(safe-area-inset-bottom)]"
      }`}
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#1f4a3c]/10 dark:bg-[#89bda8]/15 flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4 text-[#1f4a3c] dark:text-[#89bda8]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onOpenLesson(current)}
                className="text-left block font-serif text-sm font-semibold text-[#1e1d1a] dark:text-[#d6d1c7] truncate hover:underline cursor-pointer max-w-full"
              >
                {current.title}
              </button>
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(current.id)}
                  aria-label={
                    favoriteIds.includes(current.id)
                      ? "Bỏ khỏi danh sách nghe yêu thích"
                      : "Lưu vào danh sách nghe yêu thích"
                  }
                  className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
                    favoriteIds.includes(current.id)
                      ? "text-[#9c4c38] dark:text-[#d88f7a]"
                      : "text-[#868178] hover:text-[#9c4c38] dark:hover:text-[#d88f7a]"
                  }`}
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    fill={favoriteIds.includes(current.id) ? "currentColor" : "none"}
                  />
                </button>
              )}
            </div>
            <p className="text-[11px] text-[#5c5952] dark:text-[#9c9890] truncate no-justify">
              <span className="font-mono">{current.refCode}</span> · Tập{" "}
              {index + 1}/{playlist.length} ·{" "}
              {usingBrowser ? "Giọng trình duyệt" : "Tự chuyển bài kế"}
              {sleepLeftSec > 0
                ? ` · Tự tắt sau ${String(Math.floor(sleepLeftSec / 60)).padStart(
                    2,
                    "0"
                  )}:${String(sleepLeftSec % 60).padStart(2, "0")}`
                : ""}
            </p>
            {error && (
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-[11px] text-[#8b4531] dark:text-[#d88f7a] no-justify">
                  {error}
                </p>
                {isBrowserSpeechSupported() && (
                  <button
                    type="button"
                    onClick={() => playWithBrowserSpeech(index)}
                    className="text-[11px] font-medium px-2 py-0.5 rounded border border-[#1f4a3c]/40 dark:border-[#89bda8]/40 text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/10 cursor-pointer whitespace-nowrap"
                  >
                    Dùng giọng trình duyệt
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1 text-xs text-[#5c5952] dark:text-[#a8a49c]">
            <Timer className="w-3.5 h-3.5 shrink-0" />
            <select
              value={sleepMinutes}
              aria-label="Hẹn giờ tắt tự động"
              onChange={(e) =>
                setSleepMinutes(Number(e.target.value) as 0 | 10 | 20 | 30)
              }
              className="text-xs px-2 py-1 rounded border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              <option value={0}>Không hẹn tắt</option>
              <option value={10}>Tắt sau 10p</option>
              <option value={20}>Tắt sau 20p</option>
              <option value={30}>Tắt sau 30p</option>
            </select>
          </div>

          <select
            value={voice}
            aria-label="Chọn giọng đọc"
            onChange={(e) => {
              const v = e.target.value as VoiceId;
              setVoice(v);
              void loadAndPlay(index, v);
            }}
            className="text-xs px-2 py-1 rounded border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1]"
          >
            <option value="Charon">Trầm tĩnh</option>
            <option value="Kore">Ấm dịu</option>
            <option value="Zephyr">Sáng nhẹ</option>
          </select>

          <select
            value={rate}
            aria-label="Chọn tốc độ đọc"
            onChange={(e) => setRate(Number(e.target.value))}
            className="text-xs px-2 py-1 rounded border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-[#1e1d1a] dark:text-[#ece8e1] font-mono tabular-nums"
          >
            <option value={0.85}>0.85x</option>
            <option value={0.95}>0.95x</option>
            <option value={1.0}>1.0x</option>
            <option value={1.15}>1.15x</option>
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Bài trước"
              className="p-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              disabled={loading}
              aria-label={playing ? "Tạm dừng" : "Phát tiếp"}
              className="w-9 h-9 rounded-full bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] flex items-center justify-center hover:bg-[#183a2f] cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : playing ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Bài kế tiếp"
              className="p-2 rounded-lg hover:bg-[#f2efe9] dark:hover:bg-[#232724] text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              stopAudio();
              onClose();
            }}
            aria-label="Đóng trình nghe"
            className="p-1.5 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
