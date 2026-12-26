import { useEffect, useState } from "react";
import { Check, Feather, Pause, Play, X } from "lucide-react";

interface FreeWriteModalProps {
  onClose: () => void;
  onSave: (title: string, content: string, prompt: string) => void;
}

const PROMPTS = [
  "Ngay lúc này, cơ thể và cảm xúc của mình đang nói điều gì mà không cần phán xét?",
  "Có một câu nói hoặc khoảnh khắc nào hôm nay khiến mình khựng lại lâu hơn một nhịp thở?",
  "Nếu lắng nghe chính mình như một người bạn thân, mình muốn nghe lời hỏi thăm nào?",
  "Điều gì đang khiến mình hơi nặng lòng, và mình có thể buông xuống một phần nhỏ nào?",
];

export function FreeWriteModal({ onClose, onSave }: FreeWriteModalProps) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [text, setText] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const prompt = PROMPTS[promptIdx];
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const handleSave = () => {
    const clean = text.trim();
    if (!clean) return;
    onSave("5 phút lắng nghe sâu & viết không phán xét", clean, prompt);
    setSaved(true);
    setRunning(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="free-write-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] no-justify">
              <Feather className="w-3.5 h-3.5" />
              <span>Thực tập 5 phút</span>
            </p>
            <h2
              id="free-write-title"
              className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              Lắng nghe sâu & viết không phán xét
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài tập"
            className="p-1.5 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#f4f7f5] dark:bg-[#1a221e] space-y-2">
          <p className="text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
            “{prompt}”
          </p>
          <button
            type="button"
            onClick={() => setPromptIdx((i) => (i + 1) % PROMPTS.length)}
            className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline cursor-pointer"
          >
            Đổi câu gợi ý khác
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#a8a49c]">
          <span className="font-mono text-sm tabular-nums text-[#1e1d1a] dark:text-[#ece8e1]">
            {mm}:{ss}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? "Tạm dừng đồng hồ" : "Bắt đầu đếm 5 phút"}</span>
          </button>
        </div>

        <textarea
          rows={6}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (saved) setSaved(false);
          }}
          placeholder="Cứ viết tự nhiên những gì đang có mặt, không cần trau chuốt câu chữ hay đúng sai..."
          className="w-full p-4 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:border-[#1f4a3c]"
        />

        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-[#5c5952] dark:text-[#9c9890] no-justify">
            Chỉ lưu riêng tư trong Sổ tay của bạn.
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={!text.trim() || saved}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium disabled:opacity-50 cursor-pointer"
          >
            {saved && <Check className="w-3.5 h-3.5" />}
            <span>{saved ? "Đã lưu vào Sổ tay" : "Lưu vào Sổ tay"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
