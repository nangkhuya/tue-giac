import { useEffect } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  AccentColor,
  ReadingFont,
  ReadingLeading,
  ReadingPreferences,
  ReadingWidth,
  ThemeMode,
} from "../types/dharma";
import { PWAInstallButton } from "./PWAInstallButton";

interface ReadingComfortModalProps {
  themeMode: ThemeMode;
  prefs: ReadingPreferences;
  fontSize: "normal" | "large";
  onChangeTheme: (next: ThemeMode) => void;
  onChangePrefs: (next: ReadingPreferences) => void;
  onToggleFontSize: () => void;
  onClose: () => void;
}

export function ReadingComfortModal({
  themeMode,
  prefs,
  fontSize,
  onChangeTheme,
  onChangePrefs,
  onToggleFontSize,
  onClose,
}: ReadingComfortModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const setField = <K extends keyof ReadingPreferences>(
    key: K,
    value: ReadingPreferences[K]
  ) => {
    onChangePrefs({ ...prefs, [key]: value });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reading-comfort-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md max-h-[88vh] sm:max-h-[90vh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl bg-[#faf8f4] dark:bg-[#1b1f1c] border-t sm:border border-[#e4dfd6] dark:border-[#2a2f2b] px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-7 space-y-5 sm:space-y-6 shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="sm:hidden mx-auto w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] mb-1"
        />
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <h2
              id="reading-comfort-title"
              className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#8a6a33] dark:text-[#c9a96e]" />
              <span>Tùy chỉnh trang đọc</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tùy chỉnh"
            className="p-1.5 text-[#5c5952] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 text-sm">
          {/* Theme Mode */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Nền giao diện
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["light", "Sáng", "#faf8f4", "#1f4a3c"],
                  ["fresh", "Tươi mát", "#eaf1f3", "#35614e"],
                  ["dark", "Tối", "#1d1f1d", "#89bda8"],
                ] as [ThemeMode, string, string, string][]
              ).map(([id, label, bg, dot]) => {
                const active = themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeTheme(id)}
                    className={`flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[#1f4a3c] bg-[#f4f7f5] text-[#1f4a3c] dark:border-[#89bda8] dark:bg-[#1a221e] dark:text-[#89bda8]"
                        : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 inline-flex items-center justify-center"
                      style={{ backgroundColor: bg }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: dot }}
                      />
                    </span>
                    <span className="whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Family */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Kiểu chữ đọc bài
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["serif", "Chữ sách cổ điển", "font-serif"],
                  ["sans", "Chữ tròn dễ đọc (8+)", "font-sans"],
                ] as [ReadingFont, string, string][]
              ).map(([id, label, cls]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setField("fontFamily", id)}
                  className={`px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${cls} ${
                    prefs.fontFamily === id
                      ? "border-[#1f4a3c] bg-[#f4f7f5] text-[#1f4a3c] dark:border-[#89bda8] dark:bg-[#1a221e] dark:text-[#89bda8]"
                      : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c]">
              Cỡ chữ đọc
            </span>
            <button
              type="button"
              onClick={onToggleFontSize}
              className="px-3.5 py-1.5 rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] bg-white dark:bg-[#161816] text-xs font-medium text-[#1e1d1a] dark:text-[#ece8e1] cursor-pointer"
            >
              {fontSize === "large" ? "Cỡ Lớn (dễ đọc)" : "Cỡ Vừa"}
            </button>
          </div>

          {/* Line Height */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Giãn dòng
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["snug", "Gọn (1.68)"],
                  ["relaxed", "Thư thái (1.86)"],
                  ["spacious", "Rất thoáng (2.1)"],
                ] as [ReadingLeading, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setField("lineHeight", id)}
                  className={`px-2 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    prefs.lineHeight === id
                      ? "border-[#1f4a3c] bg-[#f4f7f5] text-[#1f4a3c] dark:border-[#89bda8] dark:bg-[#1a221e] dark:text-[#89bda8]"
                      : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Reading Width */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Độ rộng lề trang đọc
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["narrow", "Gọn (60ch)"],
                  ["medium", "Vừa (70ch)"],
                  ["wide", "Rộng (88ch)"],
                ] as [ReadingWidth, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setField("maxWidth", id)}
                  className={`px-2 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    prefs.maxWidth === id
                      ? "border-[#1f4a3c] bg-[#f4f7f5] text-[#1f4a3c] dark:border-[#89bda8] dark:bg-[#1a221e] dark:text-[#89bda8]"
                      : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Accent Color */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Màu nhấn giao diện
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["forest", "Xanh rừng", "#1f4a3c"],
                  ["bronze", "Đồng trầm", "#7d5c28"],
                  ["ink", "Mực đen", "#2f2d29"],
                ] as [AccentColor, string, string][]
              ).map(([id, label, swatch]) => {
                const active = (prefs.accentColor || "forest") === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setField("accentColor", id)}
                    className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[#1f4a3c] bg-[#f4f7f5] text-[#1f4a3c] dark:border-[#89bda8] dark:bg-[#1a221e] dark:text-[#89bda8]"
                        : "border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: swatch }}
                    />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Abbreviation Legend */}
          <div className="space-y-1.5 pt-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
            <p className="text-xs font-medium text-[#5c5952] dark:text-[#a8a49c] no-justify">
              Chú thích ký hiệu ngôn ngữ
            </p>
            <p className="text-[11.5px] leading-relaxed text-[#5c5952] dark:text-[#9c9890] no-justify">
              <strong className="font-mono text-[#1f4a3c] dark:text-[#89bda8]">P</strong>: Pāli
              <span className="mx-1.5 opacity-60">·</span>
              <strong className="font-mono text-[#8a6a33] dark:text-[#c9a96e]">S</strong>: Sanskrit (Phạn)
              <span className="mx-1.5 opacity-60">·</span>
              <strong className="font-mono text-[#1e1d1a] dark:text-[#ece8e1]">H</strong>: Hán
              <span className="mx-1.5 opacity-60">·</span>
              <strong className="font-mono text-[#45423c] dark:text-[#c7c2b8]">E</strong>: English
            </p>
          </div>

          {/* OS Dark Mode Toggle */}
          <div className="space-y-3 pt-3 border-t border-[#e4dfd6] dark:border-[#2a2f2b]">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <span className="space-y-0.5">
                <span className="block text-xs font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  Tự theo chế độ tối của thiết bị
                </span>
                <span className="block text-[11px] text-[#5c5952] dark:text-[#9c9890]">
                  Tự đổi nền sáng/tối khi thiết bị đổi giao diện hệ thống.
                </span>
              </span>
              <input
                type="checkbox"
                checked={Boolean(prefs.autoSystemDark)}
                onChange={(e) => setField("autoSystemDark", e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1f4a3c] shrink-0"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#e4dfd6]/80 dark:border-[#2a2f2b]">
          <div className="min-w-0">
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-4 py-2 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-xs font-medium cursor-pointer shrink-0"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
