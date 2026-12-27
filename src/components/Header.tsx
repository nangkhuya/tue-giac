import { Search, SlidersHorizontal } from "lucide-react";
import { ActiveTab } from "../types/dharma";

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSearch?: () => void;
  onOpenComfort?: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: "home", label: "Lộ trình" },
  { id: "library", label: "Kinh điển" },
  { id: "glossary", label: "Từ điển" },
  { id: "quiz", label: "Ôn tập" },
  { id: "journal", label: "Sổ tay" },
];

export function Header({
  activeTab,
  onNavigate,
  onOpenSearch,
  onOpenComfort,
}: HeaderProps) {
  return (
    <header className="md:hidden sticky top-0 z-40 bg-[#faf8f4]/95 dark:bg-[#161816]/95 backdrop-blur-sm border-b border-[#e4dfd6] dark:border-[#2a2f2b]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1e1d1a] dark:text-[#ece8e1] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] rounded-sm"
        >
          Tuệ Giác
        </button>

        {/* Zone 2: 5 concise single-line text nav links (tablet/desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b2635] rounded-sm ${
                  isActive
                    ? "text-[#8b2635] dark:text-[#e07b87]"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#8b2635] dark:bg-[#e07b87]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Quick search (mobile) + primary 1:1 action + reading comfort icon */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Tìm nhanh"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate("guide")}
            aria-current={activeTab === "guide" ? "page" : undefined}
            className={`inline-flex items-center justify-center px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8b2635] ${
              activeTab === "guide"
                ? "bg-[#8b2635] dark:bg-[#9e3545] text-[#faf8f4]"
                : "border border-[#1f4a3c]/35 dark:border-[#89bda8]/40 text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#1f4a3c]/8 dark:hover:bg-[#89bda8]/10"
            }`}
          >
            Học 1:1
          </button>
          {onOpenComfort && (
            <button
              type="button"
              onClick={onOpenComfort}
              aria-label="Trang đọc"
              title="Trang đọc"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
