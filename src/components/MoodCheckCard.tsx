import { useState } from "react";
import { Check, CloudRain, Heart, Leaf, Sun } from "lucide-react";
import { MoodLog, MoodType } from "../types/dharma";

interface MoodCheckCardProps {
  moodLogs: MoodLog[];
  onSaveMood: (mood: MoodType, note: string) => void;
  embedded?: boolean;
}

export const MOOD_META: Record<
  MoodType,
  { label: string; color: string; bg: string; icon: typeof Sun }
> = {
  peaceful: {
    label: "Bình an",
    color: "text-[#1f4a3c] dark:text-[#89bda8]",
    bg: "bg-[#f4f7f5] dark:bg-[#1a221e] border-[#1f4a3c]/40",
    icon: Leaf,
  },
  grateful: {
    label: "Biết ơn",
    color: "text-[#8a6a33] dark:text-[#c9a96e]",
    bg: "bg-[#f8f3e3] dark:bg-[#272318] border-[#8a6a33]/40",
    icon: Sun,
  },
  reflective: {
    label: "Lắng đọng",
    color: "text-[#4a5a6a] dark:text-[#9cb1c4]",
    bg: "bg-[#eef2f5] dark:bg-[#1c2228] border-[#4a5a6a]/35",
    icon: Heart,
  },
  stressed: {
    label: "Căng thẳng",
    color: "text-[#8b4531] dark:text-[#d88f7a]",
    bg: "bg-[#f8efe9] dark:bg-[#271c18] border-[#8b4531]/35",
    icon: CloudRain,
  },
};

export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function MoodCheckCard({
  moodLogs,
  onSaveMood,
  embedded = false,
}: MoodCheckCardProps) {
  const todayKey = getTodayDateKey();
  const todayLog = moodLogs.find((m) => m.dateKey === todayKey);

  const [selected, setSelected] = useState<MoodType>(
    todayLog?.mood ?? "peaceful"
  );
  const [note, setNote] = useState(todayLog?.note ?? "");
  const [saved, setSaved] = useState(false);

  const recent7 = moodLogs.slice(0, 7);

  const handleSave = () => {
    onSaveMood(selected, note.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <div
      className={
        embedded
          ? "space-y-3.5"
          : "p-6 rounded-xl border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#1b1f1c] space-y-4"
      }
    >
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#5c5952] dark:text-[#9c9890] no-justify">
            Gọi tên nhẹ trạng thái tâm lúc này — không phán xét đúng sai.
          </p>
          {todayLog && (
            <span className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              Đã ghi: {MOOD_META[todayLog.mood].label}
            </span>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
              Nhật ký cảm xúc hôm nay
            </h2>
            <p className="text-xs text-[#5c5952] dark:text-[#9c9890] no-justify">
              Gọi tên nhẹ trạng thái tâm lúc này — không phán xét đúng sai.
            </p>
          </div>
          {todayLog && (
            <span className="text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8]">
              Đã ghi: {MOOD_META[todayLog.mood].label}
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {(Object.keys(MOOD_META) as MoodType[]).map((key) => {
          const meta = MOOD_META[key];
          const Icon = meta.icon;
          const active = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSelected(key);
                setSaved(false);
              }}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? `${meta.bg} ${meta.color}`
                  : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#faf8f4] dark:hover:bg-[#232724]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          maxLength={240}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (saved) setSaved(false);
          }}
          placeholder="Một dòng ngắn về điều làm bạn thấy như vậy (tùy chọn)..."
          className="flex-1 min-h-[40px] px-3.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-xs sm:text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]"
        />
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          {saved ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Đã ghi nhẹ</span>
            </>
          ) : (
            <span>Lưu hôm nay</span>
          )}
        </button>
      </div>

      {recent7.length > 0 && (
        <div className="pt-3 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b] flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#5c5952] dark:text-[#9c9890]">
          <span className="font-medium">Những ngày gần đây:</span>
          {recent7.map((item) => (
            <span
              key={item.dateKey}
              className="inline-flex items-center gap-1 font-mono"
              title={item.note || MOOD_META[item.mood].label}
            >
              <span>{item.dateKey.slice(5)}</span>
              <span className={`font-sans font-medium ${MOOD_META[item.mood].color}`}>
                {MOOD_META[item.mood].label}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
