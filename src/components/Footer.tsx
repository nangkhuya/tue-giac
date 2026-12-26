import { BookOpen, Moon, Search, SlidersHorizontal, Sun, Type } from "lucide-react";
import { ActiveTab, ThemeMode } from "../types/dharma";
import { PWAInstallButton } from "./PWAInstallButton";

interface FooterProps {
  themeMode: ThemeMode;
  fontSize: "normal" | "large";
  onCycleTheme: () => void;
  onToggleFontSize: () => void;
  onOpenComfort: () => void;
  onOpenSearch: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export function Footer({
  themeMode,
  fontSize,
  onCycleTheme,
  onToggleFontSize,
  onOpenComfort,
  onOpenSearch,
  onNavigate,
}: FooterProps) {
  const themeLabel =
    themeMode === "sepia"
      ? "Nền giấy ấm"
      : themeMode === "dark"
      ? "Nền tối"
      : "Nền sáng";

  return (
    <footer className="border-t border-[#e4dfd6] dark:border-[#2a2f2b] mt-8">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Tuệ Giác
          </p>
          <p className="text-xs text-[#5c5952] dark:text-[#9c9890] max-w-[46ch] leading-relaxed">
            Nội dung biên soạn theo tinh thần tôn trọng kinh điển gốc, phân biệt rõ trích dẫn, truyện kể và diễn giải. Có thể cài về iPad/Laptop để đọc ngoại tuyến.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm nhanh (⌘K)</span>
          </button>

          <button
            type="button"
            onClick={onOpenComfort}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Trang đọc</span>
          </button>

          <button
            type="button"
            onClick={onToggleFontSize}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Type className="w-3.5 h-3.5" />
            <span>{fontSize === "large" ? "Chữ: Lớn" : "Chữ: Vừa"}</span>
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            aria-label="Đổi màu nền đọc (Sáng, Giấy ấm, Tối)"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#e4dfd6] dark:border-[#2a2f2b] text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {themeMode === "dark" ? (
              <Moon className="w-3.5 h-3.5" />
            ) : themeMode === "sepia" ? (
              <BookOpen className="w-3.5 h-3.5 text-[#8a6a33]" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
            <span>{themeLabel}</span>
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => onNavigate("guide")}
            className="px-2.5 py-2 text-xs font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Học 1:1
          </button>
        </div>
      </div>
    </footer>
  );
}
