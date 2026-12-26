import { useEffect, useRef, useState } from "react";
import { BookmarkPlus, Check, RotateCcw, Send } from "lucide-react";
import { StudyLevel } from "../types/dharma";
import { STUDY_LEVELS } from "../data/suttas";
import { RichText } from "./RichText";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode: "teacher" | "situation";
  saved?: boolean;
}

interface GuideViewProps {
  defaultLevel: StudyLevel;
  prefillPrompt?: string;
  onConsumePrefill?: () => void;
  onSaveToJournal: (title: string, content: string) => void;
}

const TEACHER_STARTERS = [
  "Con mới học Phật, nên bắt đầu đọc và thực tập thế nào để không bị ngợp?",
  "Sự khác nhau giữa 'nhẫn nhục' và 'đè nén cảm xúc' là gì ạ?",
  "Làm sao hiểu đúng chữ 'Buông bỏ' mà không thành thờ ơ với gia đình?",
];

const SITUATION_STARTERS = [
  "Đồng nghiệp nói điều không đúng về mình trong cuộc họp khiến mình rất ấm ức và mất ngủ.",
  "Mình hay cáu gắt với cha mẹ khi mệt mỏi, xong lại thấy rất ân hận.",
  "Mình cảm thấy lo lắng và so sánh bản thân với bạn bè đồng trang lứa mỗi khi mở mạng xã hội.",
];

export function GuideView({
  defaultLevel,
  prefillPrompt,
  onConsumePrefill,
  onSaveToJournal,
}: GuideViewProps) {
  const [mode, setMode] = useState<"teacher" | "situation">("teacher");
  const [level, setLevel] = useState<StudyLevel>(defaultLevel);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (prefillPrompt) {
      setMode("teacher");
      setInput(prefillPrompt);
      onConsumePrefill?.();
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      mode,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/dharma-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          level,
          message: text,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(
          data.error ||
            "Chưa nhận được lời giải đáp lúc này. Bạn vui lòng thử lại sau giây lát."
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        mode,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError(
        "Kết nối tới máy chủ đang gián đoạn. Bạn kiểm tra mạng và thử gửi lại nhé."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReply = (msg: ChatMessage, idx: number) => {
    const prevUser = messages
      .slice(0, idx)
      .reverse()
      .find((m) => m.role === "user");
    const title =
      msg.mode === "situation"
        ? `Soi chiếu tình huống: ${prevUser ? prevUser.content.slice(0, 56) : "Chia sẻ cá nhân"}`
        : `Học 1:1 cùng Thầy: ${prevUser ? prevUser.content.slice(0, 56) : "Lời giảng"}`;

    onSaveToJournal(title, msg.content);
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, saved: true } : m))
    );
  };

  const starters = mode === "teacher" ? TEACHER_STARTERS : SITUATION_STARTERS;

  return (
    <div className="max-w-[820px] mx-auto pt-8 pb-20 space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <p className="text-xs tracking-[0.12em] uppercase text-[#8a6a33] dark:text-[#c9a96e] font-medium">
          Phòng học 1:1 · Đồng hành tĩnh lặng
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
          {mode === "teacher"
            ? "Hỏi đáp & Giảng giải cùng Thầy"
            : "Soi chiếu tình huống đời sống"}
        </h1>
        <p className="text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[62ch]">
          {mode === "teacher"
            ? "Đặt bất kỳ câu hỏi nào về kinh điển, thuật ngữ hay cách thực tập. Ngôn từ được điều chỉnh vừa với bậc học bạn chọn."
            : "Chia sẻ một chuyện đang làm bạn băn khoăn. Trợ lý sẽ gợi mở khái niệm Phật Pháp liên quan, điều dễ hiểu sai và 2 bước thực tập nhỏ."}
        </p>
      </div>

      {/* Mode & Level Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#e4dfd6] dark:border-[#2a2f2b]">
        <div
          role="tablist"
          aria-label="Chế độ trò chuyện"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f2efe9] dark:bg-[#202622] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "teacher"}
            onClick={() => setMode("teacher")}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "teacher"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Học 1:1 cùng Thầy
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "situation"}
            onClick={() => setMode("situation")}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === "situation"
                ? "bg-white dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1] shadow-sm"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            Soi chiếu tình huống
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label
            htmlFor="guide-level"
            className="text-[#5c5952] dark:text-[#9c9890] whitespace-nowrap"
          >
            Cách giảng:
          </label>
          <select
            id="guide-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as StudyLevel)}
            className="min-h-[38px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
          >
            {STUDY_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title} ({l.subtitle})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State with Thoughtful Starters */}
      {messages.length === 0 && (
        <div className="space-y-4">
          <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
            Gợi ý để bắt đầu buổi trò chuyện:
          </p>
          <div className="divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b] border-y border-[#e4dfd6] dark:border-[#2a2f2b]">
            {starters.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="w-full py-4 text-left text-sm sm:text-[15px] text-[#1e1d1a] dark:text-[#ece8e1] hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <span>“{prompt}”</span>
                <span className="text-xs text-[#5c5952] dark:text-[#9c9890] shrink-0">
                  Chọn →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Dialogue Stream */}
      {messages.length > 0 && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#5c5952] dark:text-[#9c9890] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Bắt đầu cuộc trò chuyện mới</span>
            </button>
          </div>

          <div className="space-y-8">
            {messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user"
                    ? "ml-auto max-w-[85%] rounded-xl bg-[#f2efe9] dark:bg-[#232824] px-5 py-4"
                    : "rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-6 sm:p-7 space-y-4"
                }
              >
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e] mb-1.5">
                  {msg.role === "user"
                    ? msg.mode === "situation"
                      ? "Tình huống bạn chia sẻ"
                      : "Câu hỏi của bạn"
                    : "Lời chia sẻ & Gợi mở"}
                </p>

                {msg.role === "user" ? (
                  <p className="text-[15px] leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] whitespace-pre-wrap">
                    {msg.content}
                  </p>
                ) : (
                  <>
                    <RichText
                      content={msg.content}
                      className="text-[15px] sm:text-[16px] text-[#2b2926] dark:text-[#e2ddd5] font-serif"
                    />
                    <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                        Gợi ý dựa trên trí tuệ Phật học để tham khảo & tự quán chiếu, không thay thế tư vấn chuyên môn y tế hay pháp lý.
                      </span>
                      <button
                        type="button"
                        disabled={msg.saved}
                        onClick={() => handleSaveReply(msg, idx)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          msg.saved
                            ? "text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                            : "border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                        }`}
                      >
                        {msg.saved ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã lưu vào Sổ tay</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Lưu vào Sổ tay</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {loading && (
              <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-6 space-y-2">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  Thầy đang lắng nghe và soạn lời chia sẻ...
                </p>
                <p className="text-sm text-[#5c5952] dark:text-[#9c9890]">
                  Bạn có thể hít vào thở ra nhẹ một nhịp trong lúc chờ nhé.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#c98873] dark:border-[#784637] bg-[#fdf5f2] dark:bg-[#281c18] p-4 text-sm text-[#7f3622] dark:text-[#eab09e]"
        >
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="space-y-3 pt-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          rows={3}
          maxLength={3000}
          placeholder={
            mode === "teacher"
              ? "Ví dụ: Thầy giải thích giúp con về Duyên khởi qua một ví dụ trong gia đình..."
              : "Ví dụ: Hôm nay mình bị hiểu nhầm ở chỗ làm, trong lòng vừa buồn vừa giận..."
          }
          aria-label="Nội dung gửi tới Thầy"
          className="w-full rounded-xl border border-[#d6cfc2] dark:border-[#323833] bg-white dark:bg-[#1b1f1c] px-4 py-3.5 text-[15px] text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
        />

        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-[#5c5952] dark:text-[#9c9890]">
            Nhấn Enter để gửi · Shift + Enter để xuống dòng
          </span>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Gửi lời chia sẻ</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      <div ref={bottomRef} />
    </div>
  );
}
