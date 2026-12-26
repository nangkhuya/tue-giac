import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Loader2,
  Square,
  Type,
  Volume2,
  X,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { GlossaryTerm, SuttaLesson } from "../types/dharma";

interface SuttaReaderProps {
  lesson: SuttaLesson;
  isCompleted: boolean;
  fontSize: "normal" | "large";
  savedTermIds: string[];
  onToggleFontSize: () => void;
  onToggleSaveTerm: (termId: string) => void;
  onCompleteLesson: (lesson: SuttaLesson, note: string, application: string) => void;
  onBack: () => void;
  onOpenLesson: (lesson: SuttaLesson) => void;
  onAskTeacher: (prompt: string) => void;
}

type AudioSection = "excerpt" | "lecture";

export function SuttaReader({
  lesson,
  isCompleted,
  fontSize,
  savedTermIds,
  onToggleFontSize,
  onToggleSaveTerm,
  onCompleteLesson,
  onBack,
  onOpenLesson,
  onAskTeacher,
}: SuttaReaderProps) {
  const [note, setNote] = useState("");
  const [application, setApplication] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);

  // Audio Reading (Vietnamese TTS via server /api/tts)
  const [loadingAudio, setLoadingAudio] = useState<AudioSection | null>(null);
  const [playingSection, setPlayingSection] = useState<AudioSection | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingSection(null);
  };

  useEffect(() => {
    setNote("");
    setApplication("");
    setSavedNotice(false);
    setActiveTerm(null);
    setAudioError(null);
    stopAudio();
  }, [lesson.id]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
    };
  }, []);

  const playSection = async (section: AudioSection) => {
    if (playingSection === section) {
      stopAudio();
      return;
    }

    stopAudio();
    setAudioError(null);

    const cacheKey = `${lesson.id}:${section}`;
    const cachedUrl = audioCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      const audio = new Audio(cachedUrl);
      audioRef.current = audio;
      setPlayingSection(section);
      audio.onended = () => setPlayingSection(null);
      audio.onerror = () => {
        setPlayingSection(null);
        setAudioError("Không thể phát âm thanh trên thiết bị này.");
      };
      await audio.play().catch(() => {
        setPlayingSection(null);
      });
      return;
    }

    const textToRead =
      section === "excerpt"
        ? `${lesson.title}. Tóm tắt cốt lõi: ${lesson.summary}. Trích yếu lời kinh: ${lesson.excerptVi}`
        : `Giải thích bài ${lesson.title}. ${lesson.teacherExplanation.join(" ")} Bài thực tập hôm nay: ${lesson.dailyPractice.title}. ${lesson.dailyPractice.steps.join(" ")}`;

    setLoadingAudio(section);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToRead }),
      });

      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!res.ok || !data.audioBase64) {
        setAudioError(
          data.error || "Chưa tạo được giọng đọc cho phần này. Bạn thử lại nhé."
        );
        return;
      }

      const binary = atob(data.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
      const url = URL.createObjectURL(blob);
      audioCacheRef.current.set(cacheKey, url);

      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingSection(section);
      audio.onended = () => setPlayingSection(null);
      audio.onerror = () => {
        setPlayingSection(null);
        setAudioError("Không thể phát đoạn âm thanh này.");
      };
      await audio.play().catch(() => {
        setPlayingSection(null);
      });
    } catch {
      setAudioError("Kết nối tạm gián đoạn khi tải giọng đọc tiếng Việt.");
    } finally {
      setLoadingAudio(null);
    }
  };

  const relatedTerms = lesson.termIds
    .map((id) => GLOSSARY_TERMS.find((t) => t.id === id))
    .filter((t): t is GlossaryTerm => Boolean(t));

  const currentIndex = SUTTA_LESSONS.findIndex((s) => s.id === lesson.id);
  const nextLesson =
    currentIndex >= 0 && currentIndex < SUTTA_LESSONS.length - 1
      ? SUTTA_LESSONS[currentIndex + 1]
      : null;

  const bodySizeClass =
    fontSize === "large" ? "text-[18px] leading-[1.9]" : "text-[16px] leading-[1.82]";

  const handleSave = () => {
    onCompleteLesson(lesson, note.trim(), application.trim());
    setSavedNotice(true);
    setNote("");
    setApplication("");
    window.setTimeout(() => setSavedNotice(false), 4000);
  };

  return (
    <div className="pt-6 pb-20 space-y-8">
      {/* Top reader utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4dfd6] dark:border-[#2a2f2b] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5c5952] dark:text-[#b4b0a8] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleFontSize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
          >
            <Type className="w-3.5 h-3.5" />
            <span>{fontSize === "large" ? "Cỡ chữ: Lớn" : "Cỡ chữ: Vừa"}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onAskTeacher(
                `Thầy ơi, con đang học bài "${lesson.title}" (${lesson.refCode}). Thầy có thể giảng sâu hơn hoặc lấy thêm ví dụ đời sống giúp con dễ nhớ không ạ?`
              )
            }
            className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] hover:bg-[#183a2f] dark:hover:bg-[#3a7f68] transition-colors cursor-pointer whitespace-nowrap"
          >
            Hỏi Thầy về bài này
          </button>
        </div>
      </div>

      {/* Asymmetric Museum-Editorial Reading Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Main Reading Column */}
        <article className="lg:col-span-8 space-y-10">
          {/* Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5c5952] dark:text-[#9c9890]">
              <span className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">
                {lesson.refCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lesson.levelLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{lesson.themeName}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {lesson.durationMinutes} phút
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-[40px] leading-[1.18] font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {lesson.title}
            </h1>
            <p className="text-sm text-[#5c5952] dark:text-[#9c9890] italic">
              {lesson.paliTitle} — {lesson.collection}
            </p>

            {/* Vietnamese Audio Reading Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={loadingAudio !== null}
                onClick={() => playSection("excerpt")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingAudio === "excerpt" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : playingSection === "excerpt" ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                )}
                <span>
                  {playingSection === "excerpt"
                    ? "Dừng nghe tóm tắt & kinh"
                    : "Nghe tóm tắt & lời kinh"}
                </span>
              </button>

              <button
                type="button"
                disabled={loadingAudio !== null}
                onClick={() => playSection("lecture")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] hover:border-[#1f4a3c] dark:hover:border-[#78ad98] transition-colors cursor-pointer disabled:opacity-60"
              >
                {loadingAudio === "lecture" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : playingSection === "lecture" ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#1f4a3c] dark:text-[#89bda8]" />
                )}
                <span>
                  {playingSection === "lecture"
                    ? "Dừng nghe bài giảng"
                    : "Nghe bài giảng & thực tập"}
                </span>
              </button>
            </div>

            {audioError && (
              <p role="alert" className="text-xs text-[#8b4531] dark:text-[#d88f7a]">
                {audioError}
              </p>
            )}
          </header>

          {/* 1. Concise Summary */}
          <section className="p-6 sm:p-7 rounded-xl bg-[#f2efe9] dark:bg-[#1f2320] space-y-2.5">
            <h2 className="text-xs tracking-[0.12em] uppercase font-semibold text-[#8a6a33] dark:text-[#c9a96e]">
              Tóm tắt cốt lõi
            </h2>
            <p className={`prose-reading text-[#1e1d1a] dark:text-[#ece8e1] ${bodySizeClass}`}>
              {lesson.summary}
            </p>
          </section>

          {/* 2. Scriptural Excerpt */}
          <section className="py-6 border-y border-[#e4dfd6] dark:border-[#2a2f2b] space-y-4">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#9c9890]">
              {lesson.excerptLabel}
            </p>
            <blockquote
              className={`font-serif italic text-[#1e1d1a] dark:text-[#f0ece4] max-w-[65ch] ${
                fontSize === "large"
                  ? "text-[20px] leading-[1.8]"
                  : "text-[18px] leading-[1.78]"
              }`}
            >
              “{lesson.excerptVi}”
            </blockquote>
            {lesson.excerptPali && (
              <p className="text-xs sm:text-[13px] font-serif text-[#5c5952] dark:text-[#9c9890] leading-relaxed max-w-[65ch]">
                Nguyên văn Pāli trích yếu: <em>{lesson.excerptPali}</em>
              </p>
            )}
          </section>

          {/* 3. Teacher Explanation */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Giải thích ý nghĩa & Bài giảng dễ hiểu
            </h2>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
              Phần diễn giải thực tế giúp kết nối lời kinh với đời sống hôm nay — tách biệt với nguyên văn trích yếu phía trên.
            </p>
            <div className="space-y-4 pt-1">
              {lesson.teacherExplanation.map((para, idx) => (
                <p
                  key={idx}
                  className={`prose-reading text-[#2b2926] dark:text-[#dbd6ce] ${bodySizeClass}`}
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="pt-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Ba điểm ngắn dễ nhớ
              </h3>
              <ul className="space-y-2 text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
                {lesson.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] mt-1.5 tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 4. Misconceptions vs Right Practice */}
          <section className="space-y-5 pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                Hiểu sai thường gặp & Cách nhìn đúng
              </h2>
              <p className="text-sm text-[#5c5952] dark:text-[#9c9890]">
                Nhận diện những suy nghĩ lệch lạc giúp việc thực tập nhẹ nhàng và đúng tinh thần kinh điển hơn.
              </p>
            </div>

            <div className="space-y-4">
              {lesson.misconceptions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] grid grid-cols-1 md:grid-cols-2 gap-6"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#8b4531] dark:text-[#d88f7a]">
                      Dễ hiểu nhầm
                    </p>
                    <p className="text-sm font-medium text-[#1e1d1a] dark:text-[#ece8e1] leading-relaxed">
                      {item.wrongThought}
                    </p>
                    <p className="text-xs text-[#5c5952] dark:text-[#9c9890] leading-relaxed">
                      Hệ quả thực hành: {item.wrongPractice}
                    </p>
                  </div>
                  <div className="space-y-2 md:border-l md:border-[#e4dfd6] md:dark:border-[#2a2f2b] md:pl-6">
                    <p className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                      Hiểu đúng & thực tập lành
                    </p>
                    <p className="text-sm text-[#2b2926] dark:text-[#dbd6ce] leading-relaxed">
                      {item.rightUnderstanding}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Daily Practice Exercise */}
          <section className="p-6 sm:p-8 rounded-xl border border-[#1f4a3c]/25 dark:border-[#78ad98]/30 bg-[#f4f7f5] dark:bg-[#1a221e] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs tracking-[0.12em] uppercase font-semibold text-[#1f4a3c] dark:text-[#89bda8]">
                Bài thực tập hôm nay
              </p>
              <span className="text-xs text-[#5c5952] dark:text-[#a8a49c] tabular-nums">
                {lesson.dailyPractice.duration}
              </span>
            </div>

            <h2 className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              {lesson.dailyPractice.title}
            </h2>

            <ol className="space-y-3 text-[15px] leading-relaxed text-[#2b2926] dark:text-[#dbd6ce]">
              {lesson.dailyPractice.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] mt-1 tabular-nums shrink-0">
                    {i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="pt-4 border-t border-[#1f4a3c]/15 dark:border-[#78ad98]/20 space-y-4">
              <p className="text-sm font-serif italic text-[#1e1d1a] dark:text-[#ece8e1]">
                Câu hỏi soi lại cuối ngày: {lesson.dailyPractice.reflectionPrompt}
              </p>

              <div className="space-y-3">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Điều mình tâm đắc từ bài kinh này... (có thể để trống)"
                  aria-label="Ghi chú bài học"
                  className="w-full rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3.5 py-2.5 text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                />
                <input
                  type="text"
                  value={application}
                  onChange={(e) => setApplication(e.target.value)}
                  placeholder="Một việc nhỏ mình sẽ vận dụng hôm nay..."
                  aria-label="Việc vận dụng trong ngày"
                  className="w-full min-h-[42px] rounded-lg border border-[#d6ded8] dark:border-[#324039] bg-white dark:bg-[#161816] px-3.5 text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] text-[#faf8f4] text-sm font-medium transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isCompleted
                      ? "Lưu thêm ghi chép vào Sổ tay"
                      : "Hoàn thành & Lưu vào Sổ tay"}
                  </span>
                </button>

                {savedNotice && (
                  <span className="text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8]">
                    Đã ghi lại vào Sổ tay hôm nay.
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Next Lesson Navigation */}
          {nextLesson && (
            <div className="pt-4 border-t border-[#e4dfd6] dark:border-[#2a2f2b] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs text-[#5c5952] dark:text-[#9c9890]">
                  Bài học tiếp theo trong lộ trình
                </p>
                <p className="font-serif text-lg font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  {nextLesson.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Mở bài kế</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </article>

        {/* Sticky Quiet Margin Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-8">
          <div className="p-5 sm:p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4">
            <h3 className="text-xs tracking-[0.12em] uppercase font-semibold text-[#8a6a33] dark:text-[#c9a96e]">
              Từ vựng trong bài (bấm để xem)
            </h3>
            <div className="divide-y divide-[#e4dfd6] dark:divide-[#2a2f2b]">
              {relatedTerms.map((term) => {
                const saved = savedTermIds.includes(term.id);
                return (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => setActiveTerm(term)}
                    className="w-full py-3 flex items-center justify-between text-left hover:text-[#1f4a3c] dark:hover:text-[#89bda8] transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="font-medium text-sm text-[#1e1d1a] dark:text-[#ece8e1]">
                        {term.termVi}
                      </span>
                      {term.pali && (
                        <span className="ml-2 text-xs italic text-[#5c5952] dark:text-[#9c9890]">
                          {term.pali}
                        </span>
                      )}
                    </div>
                    {saved && (
                      <Bookmark
                        className="w-3.5 h-3.5 text-[#8a6a33] dark:text-[#c9a96e] shrink-0"
                        fill="currentColor"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-xl bg-[#f2efe9] dark:bg-[#1f2320] space-y-3 text-xs leading-relaxed text-[#5c5952] dark:text-[#a8a49c]">
            <p className="font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Nguồn tham khảo
            </p>
            <p>{lesson.traditionNote}</p>
            <p>{lesson.sourceNote}</p>
          </div>
        </aside>
      </div>

      {/* Inline Quick Term Lookup Modal */}
      {activeTerm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setActiveTerm(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="term-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 sm:p-7 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#8a6a33] dark:text-[#c9a96e] font-medium">
                  {activeTerm.category}
                </p>
                <h3
                  id="term-dialog-title"
                  className="font-serif text-2xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
                >
                  {activeTerm.termVi}
                </h3>
                <p className="text-xs text-[#5c5952] dark:text-[#9c9890] mt-0.5">
                  {[
                    activeTerm.pali ? `Pāli: ${activeTerm.pali}` : null,
                    activeTerm.sanskrit ? `Sanskrit: ${activeTerm.sanskrit}` : null,
                    activeTerm.hanViet ? `Hán: ${activeTerm.hanViet}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                aria-label="Đóng cửa sổ từ vựng"
                className="p-2 rounded-lg text-[#5c5952] hover:bg-[#e4dfd6]/50 dark:hover:bg-[#2a2f2b] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-[#1e1d1a] dark:text-[#ece8e1]">
              {activeTerm.plainExplanation}
            </p>
            <p className="text-sm leading-relaxed text-[#5c5952] dark:text-[#b4b0a8]">
              <strong className="text-[#1e1d1a] dark:text-[#ece8e1]">Ví dụ đời sống: </strong>
              {activeTerm.dailyExample}
            </p>
            <p className="text-xs leading-relaxed text-[#8b4531] dark:text-[#d88f7a] pt-2 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
              <strong>Lưu ý tránh hiểu nhầm: </strong>
              {activeTerm.commonMisconception}
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onToggleSaveTerm(activeTerm.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] cursor-pointer"
              >
                <Bookmark
                  className="w-3.5 h-3.5"
                  fill={savedTermIds.includes(activeTerm.id) ? "currentColor" : "none"}
                />
                <span>
                  {savedTermIds.includes(activeTerm.id)
                    ? "Đã lưu để ôn"
                    : "Lưu từ này"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTerm(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
