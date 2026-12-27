import {
  BookOpen,
  BookText,
  Compass,
  Layers,
  NotebookPen,
} from "lucide-react";
import { ActiveTab } from "../types/dharma";

interface BottomNavProps {
  activeTab: ActiveTab;
  hidden?: boolean;
  onNavigate: (tab: ActiveTab) => void;
}

const ITEMS: {
  id: ActiveTab;
  label: string;
  Icon: typeof Compass;
}[] = [
  { id: "home", label: "Lộ trình", Icon: Compass },
  { id: "library", label: "Kinh điển", Icon: BookOpen },
  { id: "glossary", label: "Từ điển", Icon: BookText },
  { id: "quiz", label: "Ôn tập", Icon: Layers },
  { id: "journal", label: "Sổ tay", Icon: NotebookPen },
];

export function BottomNav({
  activeTab,
  hidden = false,
  onNavigate,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng nhanh"
      aria-hidden={hidden}
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4]/95 dark:bg-[#161816]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ${
        hidden ? "translate-y-full pointer-events-none" : "translate-y-0"
      }`}
    >
      <div className="grid grid-cols-5 h-16">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8b2635] ${
                isActive
                  ? "text-[#8b2635] dark:text-[#e07b87]"
                  : "text-[#5c5952] dark:text-[#a8a49c] active:bg-[#f2efe9]/70 dark:active:bg-[#232724]/70"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2px] rounded-b-full bg-[#8b2635] dark:bg-[#e07b87]"
                />
              )}
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.25 : 1.75} />
              <span className="leading-none truncate max-w-full px-1">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
