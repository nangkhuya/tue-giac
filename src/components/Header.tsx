import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ActiveTab } from "../types/dharma";

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: "home", label: "Lộ trình" },
  { id: "library", label: "Kinh điển" },
  { id: "glossary", label: "Từ điển" },
  { id: "quiz", label: "Ôn tập" },
  { id: "journal", label: "Sổ tay" },
];

export function Header({ activeTab, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#faf8f4]/95 dark:bg-[#161816]/95 backdrop-blur-sm border-b border-[#e4dfd6] dark:border-[#2a2f2b]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="font-serif text-xl font-semibold tracking-tight text-[#1e1d1a] dark:text-[#ece8e1] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] rounded-sm"
        >
          Tuệ Giác
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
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
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a3c] rounded-sm ${
                  isActive
                    ? "text-[#1f4a3c] dark:text-[#89bda8]"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#1f4a3c] dark:bg-[#89bda8]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect("guide")}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-[#1f4a3c] hover:bg-[#183a2f] text-[#faf8f4] dark:bg-[#2f6b57] dark:hover:bg-[#3a7f68] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1f4a3c]"
          >
            Học 1:1
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816]">
          <nav className="px-5 py-3 flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`min-h-[44px] text-left text-base font-medium border-b border-[#e4dfd6]/70 dark:border-[#2a2f2b] last:border-b-0 transition-colors cursor-pointer ${
                    isActive
                      ? "text-[#1f4a3c] dark:text-[#89bda8]"
                      : "text-[#1e1d1a] dark:text-[#ece8e1]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect("guide")}
              className="mt-4 mb-2 min-h-[44px] w-full rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-sm font-medium cursor-pointer"
            >
              Học 1:1 cùng Thầy
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
