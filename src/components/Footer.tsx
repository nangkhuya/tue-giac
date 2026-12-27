import { Leaf, Moon, Search, SlidersHorizontal, Sun, Type } from "lucide-react";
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
    themeMode === "dark"
      ? "Nền tối"
      : themeMode === "fresh"
      ? "Tươi mát"
      : "Nền sáng";

  return (
    <footer className="md:hidden border-t border-[#e4dfd6] dark:border-[#2a2f2b] mt-8">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
            Tuệ Giác
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm nhanh</span>
          </button>

          <button
            type="button"
            onClick={onOpenComfort}
            className="inline-flex items-center gap-1.5 text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Trang đọc</span>
          </button>

          <button
            type="button"
            onClick={onToggleFontSize}
            className="inline-flex items-center gap-1.5 text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Type className="w-3.5 h-3.5" />
            <span>{fontSize === "large" ? "Chữ lớn" : "Chữ vừa"}</span>
          </button>

          <button
            type="button"
            onClick={onCycleTheme}
            aria-label="Đổi màu nền đọc (Sáng, Tươi mát, Tối)"
            className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              themeMode === "fresh"
                ? "text-[#1f4a3c] font-medium"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
            }`}
          >
            {themeMode === "dark" ? (
              <Moon className="w-3.5 h-3.5" />
            ) : themeMode === "fresh" ? (
              <Leaf className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
            <span>{themeLabel}</span>
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => onNavigate("guide")}
            className="font-medium text-[#1f4a3c] dark:text-[#89bda8] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Học 1:1
          </button>
        </div>
      </div>
    </footer>
  );
}
