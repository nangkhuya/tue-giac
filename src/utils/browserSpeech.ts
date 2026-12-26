/**
 * Lightweight browser Web Speech API helper (vi-VN) for explicit user-chosen
 * fallback when the server Gemini TTS daily Free Tier quota is reached.
 */

let activeRunId = 0;

export function isBrowserSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

export function stopBrowserSpeech(): void {
  activeRunId += 1;
  if (!isBrowserSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancel edge cases
  }
}

export function pauseBrowserSpeech(): void {
  if (!isBrowserSpeechSupported()) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // Ignore
  }
}

export function resumeBrowserSpeech(): void {
  if (!isBrowserSpeechSupported()) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // Ignore
  }
}

function pickVietnameseVoice(): SpeechSynthesisVoice | null {
  if (!isBrowserSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === "vi-vn") ||
    voices.find((v) => v.lang.toLowerCase().startsWith("vi")) ||
    null
  );
}

function splitIntoChunks(text: string, maxLen = 220): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?;\n]+[.!?;\n]*/g) || [clean];
  const chunks: string[] = [];
  let current = "";
  for (const raw of sentences) {
    const piece = raw.trim();
    if (!piece) continue;
    if ((current + " " + piece).trim().length <= maxLen) {
      current = (current + " " + piece).trim();
    } else {
      if (current) chunks.push(current);
      if (piece.length <= maxLen) {
        current = piece;
      } else {
        for (let i = 0; i < piece.length; i += maxLen) {
          chunks.push(piece.slice(i, i + maxLen).trim());
        }
        current = "";
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function speakWithBrowser(
  text: string,
  options: {
    rate?: number;
    onEnd?: () => void;
    onError?: (msg: string) => void;
  } = {}
): void {
  if (!isBrowserSpeechSupported()) {
    options.onError?.("Trình duyệt này chưa hỗ trợ đọc giọng nói trực tiếp.");
    return;
  }

  stopBrowserSpeech();
  const runId = activeRunId;
  const chunks = splitIntoChunks(text);
  if (!chunks.length) {
    options.onEnd?.();
    return;
  }

  const rate = Math.max(0.75, Math.min(1.4, options.rate ?? 0.95));

  const startSpeaking = () => {
    if (runId !== activeRunId) return;
    const viVoice = pickVietnameseVoice();
    let idx = 0;

    const speakNext = () => {
      if (runId !== activeRunId) return;
      if (idx >= chunks.length) {
        options.onEnd?.();
        return;
      }
      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      utter.lang = "vi-VN";
      utter.rate = rate;
      if (viVoice) utter.voice = viVoice;
      utter.onend = () => {
        idx += 1;
        speakNext();
      };
      utter.onerror = (ev) => {
        if (runId !== activeRunId) return;
        if (ev.error === "canceled" || ev.error === "interrupted") return;
        options.onError?.(
          "Thiết bị chưa phát được giọng đọc tiếng Việt. Bạn thử đọc văn bản trực tiếp nhé."
        );
      };
      window.speechSynthesis.speak(utter);
    };

    speakNext();
  };

  // Safari / Chrome sometimes load voices asynchronously on first call
  if (window.speechSynthesis.getVoices().length > 0) {
    startSpeaking();
  } else {
    let started = false;
    const once = () => {
      if (started) return;
      started = true;
      window.speechSynthesis.removeEventListener("voiceschanged", once);
      startSpeaking();
    };
    window.speechSynthesis.addEventListener("voiceschanged", once);
    window.setTimeout(once, 350);
  }
}
