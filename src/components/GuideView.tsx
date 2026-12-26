import { useEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  FileText,
  History,
  ImagePlus,
  Layers,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  CustomFlashcard,
  GuideSession,
  GuideSessionMessage,
  StudyLevel,
} from "../types/dharma";
import { STUDY_LEVELS } from "../data/suttas";
import { formatViTime } from "../utils/storage";
import { RichText } from "./RichText";

interface AttachedImage {
  mimeType: string;
  data: string;
  previewUrl: string;
  name: string;
}

interface ChatMessage extends GuideSessionMessage {
  imagePreview?: string;
  saved?: boolean;
  cardSaved?: boolean;
}

interface GuideViewProps {
  defaultLevel: StudyLevel;
  prefillPrompt?: string;
  sessions: GuideSession[];
  onConsumePrefill?: () => void;
  onSaveToJournal: (title: string, content: string) => void;
  onSaveSession: (session: GuideSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onCreateCustomCard: (card: CustomFlashcard) => void;
}

const TEACHER_STARTERS = [
  "Mình mới tìm hiểu, nên bắt đầu đọc và thực tập thế nào để không bị ngợp?",
  "Sự khác nhau giữa 'nhẫn nhục' và 'đè nén cảm xúc' là gì?",
  "Làm sao hiểu đúng chữ 'Buông bỏ' mà không thành thờ ơ với gia đình?",
];

const SITUATION_STARTERS = [
  "Đồng nghiệp nói điều không đúng về mình trong cuộc họp khiến mình rất ấm ức và mất ngủ.",
  "Mình hay cáu gắt với cha mẹ khi mệt mỏi, xong lại thấy rất ân hận.",
  "Mình cảm thấy lo lắng và so sánh bản thân với bạn bè mỗi khi mở mạng xã hội.",
];

async function readAndCompressImage(file: File): Promise<AttachedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
    reader.onload = () => {
      const result = String(reader.result || "");
      const img = new Image();
      img.onerror = () => reject(new Error("Tệp ảnh không hợp lệ."));
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Không thể xử lý ảnh trên trình duyệt này."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outMime = "image/jpeg";
        const dataUrl = canvas.toDataURL(outMime, 0.82);
        const base64 = dataUrl.split(",")[1] || "";
        resolve({
          mimeType: outMime,
          data: base64,
          previewUrl: dataUrl,
          name: file.name,
        });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function stripMarkdownShort(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/#+\s?/g, "")
    .replace(/`/g, "")
    .trim();
}

export function GuideView({
  defaultLevel,
  prefillPrompt,
  sessions,
  onConsumePrefill,
  onSaveToJournal,
  onSaveSession,
  onDeleteSession,
  onCreateCustomCard,
}: GuideViewProps) {
  const [mode, setMode] = useState<"teacher" | "situation">("teacher");
  const [level, setLevel] = useState<StudyLevel>(defaultLevel);
  const [input, setInput] = useState("");
  const [showPassageBox, setShowPassageBox] = useState(false);
  const [passage, setPassage] = useState("");
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => `gs-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick create flashcard modal state
  const [cardDraft, setCardDraft] = useState<{
    msgId: string;
    front: string;
    back: string;
    hint: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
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

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Bạn vui lòng chọn tệp hình ảnh (JPG, PNG hoặc WebP).");
      return;
    }
    try {
      const processed = await readAndCompressImage(file);
      setAttachedImage(processed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể đính kèm ảnh này."
      );
    }
  };

  const persistSession = (
    curSessionId: string,
    curMode: "teacher" | "situation",
    msgs: ChatMessage[]
  ) => {
    if (msgs.length === 0) return;
    const firstUser = msgs.find((m) => m.role === "user");
    const title = (firstUser?.content || "Cuộc trò chuyện cùng Thầy").slice(
      0,
      120
    );
    const cleanMessages: GuideSessionMessage[] = msgs.slice(-16).map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content.slice(0, 2200),
      mode: m.mode,
      ...(m.passage ? { passage: m.passage.slice(0, 800) } : {}),
    }));
    onSaveSession({
      id: curSessionId,
      title,
      mode: curMode,
      messages: cleanMessages,
      updatedAt: new Date().toISOString(),
    });
  };

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    const trimmedPassage = passage.trim();
    const currentImage = attachedImage;

    if ((!text && !trimmedPassage && !currentImage) || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content:
        text ||
        (currentImage
          ? "Nhờ Thầy đọc và giải thích dễ hiểu trang kinh trong ảnh này ạ."
          : "Nhờ Thầy giảng dễ hiểu đoạn văn con vừa đính kèm ạ."),
      mode,
      passage: trimmedPassage || undefined,
      imagePreview: currentImage?.previewUrl,
    };

    const nextWithUser = [...messages, userMsg];
    setMessages(nextWithUser);
    setInput("");
    setPassage("");
    setShowPassageBox(false);
    setAttachedImage(null);
    setLoading(true);

    try {
      const response = await fetch("/api/dharma-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          level,
          message: text,
          passage: trimmedPassage || undefined,
          image: currentImage
            ? { mimeType: currentImage.mimeType, data: currentImage.data }
            : undefined,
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
      const updated = [...nextWithUser, assistantMsg];
      setMessages(updated);
      persistSession(sessionId, mode, updated);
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
        ? `Soi chiếu tình huống: ${
            prevUser ? prevUser.content.slice(0, 56) : "Chia sẻ cá nhân"
          }`
        : `Học 1:1 cùng Thầy: ${
            prevUser ? prevUser.content.slice(0, 56) : "Lời giảng"
          }`;

    onSaveToJournal(title, msg.content);
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, saved: true } : m))
    );
  };

  const openCardCreator = (msg: ChatMessage, idx: number) => {
    const prevUser = messages
      .slice(0, idx)
      .reverse()
      .find((m) => m.role === "user");
    setCardDraft({
      msgId: msg.id,
      front: (prevUser?.content || "Ý chính từ buổi Học 1:1").slice(0, 140),
      back: stripMarkdownShort(msg.content).slice(0, 600),
      hint: msg.mode === "situation" ? "Tình huống đời sống" : "Học 1:1 cùng Thầy",
    });
  };

  const submitCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardDraft || !cardDraft.front.trim() || !cardDraft.back.trim()) return;
    onCreateCustomCard({
      id: `card-${Date.now()}`,
      front: cardDraft.front.trim().slice(0, 200),
      back: cardDraft.back.trim().slice(0, 1200),
      hint: cardDraft.hint.trim().slice(0, 200) || undefined,
      date: new Date().toISOString(),
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === cardDraft.msgId ? { ...m, cardSaved: true } : m))
    );
    setCardDraft(null);
  };

  const startNewChat = () => {
    setSessionId(`gs-${Date.now()}`);
    setMessages([]);
    setError(null);
  };

  const reopenSession = (sess: GuideSession) => {
    setSessionId(sess.id);
    setMode(sess.mode);
    setMessages(sess.messages);
    setShowHistory(false);
    setError(null);
  };

  const starters = mode === "teacher" ? TEACHER_STARTERS : SITUATION_STARTERS;
  const canSend =
    !loading &&
    (input.trim().length > 0 ||
      passage.trim().length > 0 ||
      attachedImage !== null);

  return (
    <div className="max-w-[820px] mx-auto pt-8 pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.12em] uppercase text-[#8a6a33] dark:text-[#c9a96e] font-medium">
            Phòng học 1:1 · Lưu lịch sử & Tạo thẻ ôn
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            {mode === "teacher"
              ? "Hỏi đáp & Giảng giải cùng Thầy"
              : "Soi chiếu tình huống đời sống"}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c5952] dark:text-[#a8a49c] max-w-[60ch]">
            {mode === "teacher"
              ? "Đặt câu hỏi trực tiếp, dán đoạn kinh khó hiểu hoặc chụp ảnh trang sách kinh. Mọi buổi hỏi đáp đều tự lưu để bạn xem lại hoặc biến thành thẻ flashcards."
              : "Chia sẻ một chuyện đang làm bạn băn khoăn. Trợ lý gợi mở khái niệm thiết thực, điều dễ hiểu nhầm và 2 bước thực tập nhỏ."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHistory((h) => !h)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          <span>Lịch sử ({sessions.length})</span>
        </button>
      </div>

      {/* Collapsible History Drawer */}
      {showHistory && (
        <section className="p-5 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f2efe9] dark:bg-[#1f2320] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8a6a33] dark:text-[#c9a96e]">
              Các buổi hỏi đáp gần đây
            </h2>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-xs text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
            >
              Đóng
            </button>
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-[#5c5952] dark:text-[#a8a49c] py-3">
              Chưa có cuộc trò chuyện nào được lưu. Khi bạn gửi câu hỏi, lịch sử sẽ tự lưu tại đây.
            </p>
          ) : (
            <div className="divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b]">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => reopenSession(s)}
                    className="text-left flex-1 min-w-0 cursor-pointer group"
                  >
                    <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate group-hover:text-[#1f4a3c] dark:group-hover:text-[#89bda8]">
                      {s.title}
                    </p>
                    <p className="text-[11px] text-[#5c5952] dark:text-[#9c9890] tabular-nums">
                      {s.mode === "situation" ? "Tình huống" : "Học 1:1"} ·{" "}
                      {s.messages.length} lượt · {formatViTime(s.updatedAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    aria-label="Xóa buổi trò chuyện"
                    className="p-1.5 text-[#868178] hover:text-[#8b4531] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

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
                : "text-[#5c5952] dark:text-[#a8a49c]"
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
                : "text-[#5c5952] dark:text-[#a8a49c]"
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

      {/* Empty State */}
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
                onClick={() => void sendMessage(prompt)}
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
              onClick={startNewChat}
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
                    ? "ml-auto max-w-[85%] rounded-xl bg-[#f2efe9] dark:bg-[#232824] px-5 py-4 space-y-3"
                    : "rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-6 sm:p-7 space-y-4"
                }
              >
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  {msg.role === "user"
                    ? msg.mode === "situation"
                      ? "Tình huống bạn chia sẻ"
                      : "Câu hỏi của bạn"
                    : "Lời chia sẻ & Gợi mở"}
                </p>

                {msg.role === "user" ? (
                  <>
                    {msg.imagePreview && (
                      <img
                        src={msg.imagePreview}
                        alt="Ảnh trang kinh đã đính kèm"
                        className="max-h-60 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] object-contain"
                      />
                    )}
                    {msg.passage && (
                      <blockquote className="p-3 rounded-lg bg-[#faf8f4] dark:bg-[#161816] border border-[#e4dfd6] dark:border-[#2a2f2b] text-xs font-serif italic text-[#5c5952] dark:text-[#b4b0a8] whitespace-pre-wrap">
                        {msg.passage}
                      </blockquote>
                    )}
                    <p className="text-[15px] leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1] whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </>
                ) : (
                  <>
                    <RichText
                      content={msg.content}
                      className="text-[15px] sm:text-[16px] text-[#2b2926] dark:text-[#e2ddd5] font-serif"
                    />
                    <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                        Gợi ý tham khảo để tự quán chiếu.
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={msg.cardSaved}
                          onClick={() => openCardCreator(msg, idx)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            msg.cardSaved
                              ? "text-[#1f4a3c] dark:text-[#89bda8] cursor-default"
                              : "border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
                          }`}
                        >
                          {msg.cardSaved ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Đã tạo thẻ</span>
                            </>
                          ) : (
                            <>
                              <Layers className="w-3.5 h-3.5" />
                              <span>Tạo thẻ Flashcard</span>
                            </>
                          )}
                        </button>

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
                              <span>Đã lưu Sổ tay</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="w-3.5 h-3.5" />
                              <span>Lưu Sổ tay</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}

            {loading && (
              <div className="rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] p-6 space-y-2">
                <p className="text-xs font-medium text-[#8a6a33] dark:text-[#c9a96e]">
                  Thầy đang đọc và soạn lời chia sẻ...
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
          void sendMessage();
        }}
        className="space-y-3 pt-2"
      >
        {attachedImage && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c]">
            <img
              src={attachedImage.previewUrl}
              alt="Xem trước ảnh trang kinh"
              className="w-16 h-16 object-cover rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                {attachedImage.name}
              </p>
              <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                Ảnh trang kinh sẵn sàng gửi kèm câu hỏi
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              aria-label="Gỡ ảnh đính kèm"
              className="p-2 text-[#5c5952] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {showPassageBox && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#5c5952] dark:text-[#9c9890]">
              <label htmlFor="sutta-passage-input">
                Dán đoạn văn / đoạn kinh muốn hỏi:
              </label>
              <button
                type="button"
                onClick={() => {
                  setPassage("");
                  setShowPassageBox(false);
                }}
                className="hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
              >
                Ẩn ô đoạn văn
              </button>
            </div>
            <textarea
              id="sutta-passage-input"
              value={passage}
              onChange={(e) => setPassage(e.target.value)}
              rows={3}
              maxLength={4000}
              placeholder="Dán nguyên văn đoạn sách hoặc câu kinh bạn chưa rõ tại đây..."
              className="w-full rounded-xl border border-[#d6cfc2] dark:border-[#323833] bg-[#f7f4ee] dark:bg-[#1f2320] px-4 py-3 text-sm font-serif text-[#1e1d1a] dark:text-[#ece8e1] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
            />
          </div>
        )}

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void sendMessage();
            }
          }}
          rows={3}
          maxLength={3000}
          placeholder={
            mode === "teacher"
              ? "Hỏi về câu kinh, đính kèm ảnh trang sách hoặc dán đoạn văn cần giải nghĩa..."
              : "Ví dụ: Hôm nay mình bị hiểu nhầm ở chỗ làm, trong lòng vừa buồn vừa giận..."
          }
          aria-label="Nội dung gửi tới Thầy"
          className="w-full rounded-xl border border-[#d6cfc2] dark:border-[#323833] bg-white dark:bg-[#1b1f1c] px-4 py-3.5 text-[15px] text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c] leading-relaxed"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImagePick}
          className="hidden"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
              <span>Ảnh trang kinh</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPassageBox((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
              <span>Dán đoạn văn</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!canSend}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] disabled:opacity-50 text-[#faf8f4] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Gửi lời chia sẻ</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Flashcard creator modal */}
      {cardDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setCardDraft(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            onSubmit={submitCustomCard}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Tạo thẻ Flashcard từ lời giảng
              </h3>
              <button
                type="button"
                onClick={() => setCardDraft(null)}
                className="p-1 text-[#5c5952] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block space-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
                <span>Mặt trước (câu hỏi / ý gợi nhớ):</span>
                <input
                  type="text"
                  maxLength={200}
                  required
                  value={cardDraft.front}
                  onChange={(e) =>
                    setCardDraft((d) => (d ? { ...d, front: e.target.value } : d))
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                />
              </label>
              <label className="block space-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
                <span>Mặt sau (ý cô đọng để nhớ):</span>
                <textarea
                  rows={5}
                  maxLength={1200}
                  required
                  value={cardDraft.back}
                  onChange={(e) =>
                    setCardDraft((d) => (d ? { ...d, back: e.target.value } : d))
                  }
                  className="w-full p-3 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-sm text-[#1e1d1a] dark:text-[#ece8e1]"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCardDraft(null)}
                className="px-3.5 py-2 text-xs text-[#5c5952] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer"
              >
                Lưu vào mục Ôn tập
              </button>
            </div>
          </form>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
