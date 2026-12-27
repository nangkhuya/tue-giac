import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  BookText,
  Cloud,
  Compass,
  Layers,
  Leaf,
  Moon,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SlidersHorizontal,
  Sun,
  Type,
  Users,
  Wind,
} from "lucide-react";
import { GLOSSARY_TERMS } from "../data/glossary";
import { SUTTA_LESSONS } from "../data/suttas";
import { ActiveTab, ThemeMode } from "../types/dharma";
import { PWAInstallButton } from "./PWAInstallButton";

interface SidebarNavProps {
  activeTab: ActiveTab;
  completedCount: number;
  savedTermCount: number;
  journalCount: number;
  themeMode: ThemeMode;
  fontSize: "normal" | "large";
  userEmail: string | null;
  syncStatus: "local" | "syncing" | "synced" | "error";
  onNavigate: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onOpenQuickCalm: () => void;
  onOpenBell: () => void;
  onOpenComfort: () => void;
  onCycleTheme: () => void;
  onToggleFontSize: () => void;
  onSignIn: () => void;
  hasActivePageFilter?: boolean;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  Icon: typeof Compass;
}[] = [
  { id: "home", label: "Lộ trình", Icon: Compass },
  { id: "library", label: "Kinh điển", Icon: BookOpen },
  { id: "glossary", label: "Từ điển", Icon: BookText },
  { id: "quiz", label: "Ôn tập", Icon: Layers },
  { id: "journal", label: "Sổ tay", Icon: NotebookPen },
  { id: "guide", label: "Học 1:1", Icon: Users },
];

export function SidebarNav({
  activeTab,
  completedCount,
  savedTermCount,
  journalCount,
  themeMode,
  fontSize,
  userEmail,
  syncStatus,
  onNavigate,
  onOpenSearch,
  onOpenQuickCalm,
  onOpenBell,
  onOpenComfort,
  onCycleTheme,
  onToggleFontSize,
  onSignIn,
  hasActivePageFilter = false,
}: SidebarNavProps) {
  const [flyoutOpen, setFlyoutOpen] = useState(false);

  const themeLabel =
    themeMode === "dark"
      ? "Nền tối"
      : themeMode === "fresh"
      ? "Tươi mát"
      : "Nền sáng";

  const getCount = (id: ActiveTab): string | null => {
    if (id === "home") return `${completedCount}/${SUTTA_LESSONS.length}`;
    if (id === "library") return String(SUTTA_LESSONS.length);
    if (id === "glossary") return String(GLOSSARY_TERMS.length);
    if (id === "quiz" && savedTermCount > 0) return String(savedTermCount);
    if (id === "journal" && journalCount > 0) return String(journalCount);
    return null;
  };

  useEffect(() => {
    if (!flyoutOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFlyoutOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flyoutOpen]);

  const handleNavClick = (id: ActiveTab) => {
    onNavigate(id);
    setFlyoutOpen(false);
  };

  const handleActionClick = (fn: () => void) => {
    fn();
    setFlyoutOpen(false);
  };

  const ThemeIcon =
    themeMode === "dark" ? Moon : themeMode === "fresh" ? Leaf : Sun;

  return (
    <>
      {/* Default Closed Slim Icon Rail (64px) — Pinterest-style */}
      <aside
        aria-label="Thanh điều hướng ứng dụng"
        className="hidden md:flex flex-col items-center shrink-0 w-16 sticky top-0 h-screen py-3 border-r border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#f4f1ea] dark:bg-[#181b18] select-none z-30"
      >
        {/* Top toggle / expand button */}
        <button
          type="button"
          onClick={() => setFlyoutOpen(true)}
          title="Mở menu điều hướng"
          aria-label="Mở menu điều hướng"
          aria-expanded={flyoutOpen}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-[#1e1d1a] dark:text-[#ece8e1] hover:bg-[#ebe6dc] dark:hover:bg-[#232724] transition-colors cursor-pointer mb-2"
        >
          <PanelLeftOpen className="w-[18px] h-[18px]" strokeWidth={1.85} />
        </button>

        {/* Instant Search icon */}
        <button
          type="button"
          onClick={onOpenSearch}
          title="Tìm kiếm: toàn app hoặc trang này (⌘K)"
          aria-label="Tìm kiếm toàn app hoặc trong trang đang mở"
          className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer mb-3 ${
            hasActivePageFilter
              ? "text-[#8b2635] dark:text-[#e07b87] bg-[#8b2635]/8 dark:bg-[#e07b87]/12"
              : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc] dark:hover:bg-[#232724] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
          }`}
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={1.8} />
          {hasActivePageFilter && (
            <span
              className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#8b2635] dark:bg-[#e07b87]"
              aria-hidden="true"
            />
          )}
        </button>

        {/* Primary Icon Navigation */}
        <nav aria-label="Điều hướng chính" className="flex flex-col items-center gap-1 flex-1">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavClick(id)}
                title={label}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
                className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b2635] ${
                  isActive
                    ? "bg-white dark:bg-[#232724] text-[#8b2635] dark:text-[#e07b87] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#635f57] dark:text-[#a5a097] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={isActive ? 2.2 : 1.75} />
                {/* Subtle hover tooltip */}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-[52px] px-2.5 py-1 rounded-md bg-[#1e1d1a] dark:bg-[#ece8e1] text-[#faf8f4] dark:text-[#161816] text-xs font-medium whitespace-nowrap shadow-md z-50">
                  {label}
                </span>
              </button>
            );
          })}

          <div className="w-6 h-px bg-[#dfd9ce] dark:bg-[#2c322d] my-2" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenQuickCalm}
            title="Thở chậm 3 phút"
            aria-label="Thở chậm 3 phút"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623] transition-colors cursor-pointer"
          >
            <Wind className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onOpenBell}
            title="Chuông ngồi yên"
            aria-label="Chuông ngồi yên"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#8a6a33] dark:text-[#c9a96e] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623] transition-colors cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
        </nav>

        {/* Bottom utility icons */}
        <div className="flex flex-col items-center gap-1 pt-2 border-t border-[#e4dfd6] dark:border-[#262b27]">
          <button
            type="button"
            onClick={onOpenComfort}
            title="Tùy chỉnh trang đọc"
            aria-label="Tùy chỉnh trang đọc"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleFontSize}
            title={`Cỡ chữ: ${fontSize === "large" ? "Lớn (bấm để về vừa)" : "Vừa (bấm để phóng lớn)"}`}
            aria-label={`Đổi cỡ chữ (${fontSize === "large" ? "Lớn" : "Vừa"})`}
            aria-pressed={fontSize === "large"}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              fontSize === "large"
                ? "bg-[#ebe6dc] dark:bg-[#232724] text-[#1f4a3c] dark:text-[#89bda8]"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623]"
            }`}
          >
            <Type className={fontSize === "large" ? "w-[18px] h-[18px]" : "w-4 h-4"} strokeWidth={fontSize === "large" ? 2.2 : 1.9} />
          </button>
          <button
            type="button"
            onClick={onCycleTheme}
            title={`Đổi nền (${themeLabel})`}
            aria-label={`Đổi màu nền (${themeLabel})`}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              themeMode === "fresh"
                ? "bg-[#e0ece8] text-[#35614e]"
                : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/85 dark:hover:bg-[#222623]"
            }`}
          >
            <ThemeIcon className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Pinterest-style Floating Flyout Sidebar Overlay (does NOT push main content!) */}
      <div
        aria-hidden={!flyoutOpen}
        className={`hidden md:block fixed inset-0 z-50 transition-opacity duration-200 ${
          flyoutOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Soft click-away backdrop */}
        <div
          onClick={() => setFlyoutOpen(false)}
          className="absolute inset-0 bg-black/15 dark:bg-black/40 backdrop-blur-[1px]"
        />

        {/* Floating Drawer Panel */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng Tuệ Giác"
          className={`absolute top-0 left-0 bottom-0 w-[264px] bg-[#f4f1ea] dark:bg-[#181b18] border-r border-[#e0dad0] dark:border-[#2a2f2b] shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
            flyoutOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Flyout Header */}
          <div className="px-4 pt-4 pb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavClick("home")}
              className="font-serif text-lg font-semibold tracking-tight text-[#1e1d1a] dark:text-[#ece8e1] whitespace-nowrap cursor-pointer"
            >
              Tuệ Giác
            </button>
            <button
              type="button"
              onClick={() => setFlyoutOpen(false)}
              title="Thu gọn thanh bên"
              aria-label="Thu gọn thanh bên"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc] dark:hover:bg-[#232724] transition-colors cursor-pointer"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Search trigger */}
          <div className="px-3 pb-3">
            <button
              type="button"
              onClick={() => handleActionClick(onOpenSearch)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#e0dad0] dark:border-[#2c322d] bg-[#faf8f4] dark:bg-[#131513] hover:border-[#c8c0b3] dark:hover:border-[#3c433d] flex items-center justify-between gap-2 text-xs text-[#6a665f] dark:text-[#9c9890] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search
                  className={`w-3.5 h-3.5 shrink-0 ${
                    hasActivePageFilter
                      ? "text-[#8b2635] dark:text-[#e07b87]"
                      : "text-[#868178]"
                  }`}
                />
                <span className="truncate">
                  {hasActivePageFilter ? "Đang lọc trang..." : "Tìm kiếm..."}
                </span>
              </span>
              <kbd className="font-mono text-[10px] text-[#868178] shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Nav items with labels + counts */}
          <nav className="px-2.5 space-y-0.5 flex-1 overflow-y-auto">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              const count = getCount(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full h-9 px-3 rounded-lg flex items-center justify-between gap-2 text-[13.5px] transition-colors cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#232724] text-[#8b2635] dark:text-[#e07b87] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                      : "text-[#4a4741] dark:text-[#b4b0a8] hover:bg-[#ebe6dc]/75 dark:hover:bg-[#202421] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? "text-[#8b2635] dark:text-[#e07b87]"
                          : "text-[#7a756c] dark:text-[#8f8a82]"
                      }`}
                      strokeWidth={isActive ? 2.1 : 1.75}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  {count && (
                    <span
                      className={`font-mono text-[11px] tabular-nums shrink-0 ${
                        isActive
                          ? "text-[#8b2635]/80 dark:text-[#e07b87]/80"
                          : "text-[#868178]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-4 mt-4 border-t border-[#e4dfd6] dark:border-[#262b27] space-y-0.5">
              <p className="px-3 pb-1 text-[11px] font-medium text-[#868178]">
                Thực hành nhanh
              </p>
              <button
                type="button"
                onClick={() => handleActionClick(onOpenQuickCalm)}
                className="w-full h-9 px-3 rounded-lg flex items-center gap-2.5 text-[13px] text-[#4a4741] dark:text-[#b4b0a8] hover:bg-[#ebe6dc]/75 dark:hover:bg-[#202421] transition-colors cursor-pointer"
              >
                <Wind className="w-4 h-4 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
                <span>Thở chậm 3 phút</span>
              </button>
              <button
                type="button"
                onClick={() => handleActionClick(onOpenBell)}
                className="w-full h-9 px-3 rounded-lg flex items-center gap-2.5 text-[13px] text-[#4a4741] dark:text-[#b4b0a8] hover:bg-[#ebe6dc]/75 dark:hover:bg-[#202421] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 shrink-0 text-[#8a6a33] dark:text-[#c9a96e]" />
                <span>Chuông ngồi yên</span>
              </button>
            </div>
          </nav>

          {/* Bottom utilities */}
          <div className="p-3 border-t border-[#e4dfd6] dark:border-[#262b27] space-y-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleActionClick(onOpenComfort)}
                className="flex-1 h-8 rounded-md inline-flex items-center justify-center gap-1.5 text-xs text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/80 dark:hover:bg-[#232724] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Trang đọc</span>
              </button>
              <button
                type="button"
                onClick={onToggleFontSize}
                aria-pressed={fontSize === "large"}
                className={`flex-1 h-8 rounded-md inline-flex items-center justify-center gap-1 text-xs cursor-pointer transition-colors ${
                  fontSize === "large"
                    ? "bg-[#ebe6dc] dark:bg-[#232724] text-[#1f4a3c] dark:text-[#89bda8] font-medium"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/80 dark:hover:bg-[#232724]"
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>{fontSize === "large" ? "Chữ lớn" : "Chữ vừa"}</span>
              </button>
              <button
                type="button"
                onClick={onCycleTheme}
                title={`Đổi nền: ${themeLabel}`}
                aria-label={`Đổi nền (${themeLabel})`}
                className={`h-8 w-8 shrink-0 rounded-md inline-flex items-center justify-center cursor-pointer transition-colors ${
                  themeMode === "fresh"
                    ? "bg-[#e0ece8] text-[#35614e]"
                    : "text-[#5c5952] dark:text-[#a8a49c] hover:bg-[#ebe6dc]/80 dark:hover:bg-[#232724]"
                }`}
              >
                <ThemeIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="empty:hidden">
              <PWAInstallButton />
            </div>

            <div className="px-1 flex items-center gap-2 text-xs text-[#6a665f] dark:text-[#9c9890]">
              <Cloud className="w-3.5 h-3.5 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
              {userEmail ? (
                <span className="truncate" title={userEmail}>
                  {syncStatus === "syncing"
                    ? "Đang đồng bộ..."
                    : syncStatus === "error"
                    ? "Tạm gián đoạn"
                    : userEmail}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleActionClick(onSignIn)}
                  className="truncate hover:text-[#1f4a3c] dark:hover:text-[#89bda8] underline underline-offset-2 cursor-pointer text-left"
                >
                  Đăng nhập đồng bộ
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
