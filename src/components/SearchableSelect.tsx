import { ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { normalizeVi } from "../utils/localNotebook";

export interface SearchableOption {
  value: string;
  label: string;
  badge?: string;
  group?: string;
  searchText?: string;
}

interface SearchableSelectProps {
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  id?: string;
  clearValue?: string;
  showClear?: boolean;
  searchable?: boolean;
  placement?: "inline" | "overlay-down" | "overlay-up";
  align?: "left" | "right";
  activeTone?: "neutral" | "forest" | "gold";
  mono?: boolean;
  size?: "xs" | "sm";
  className?: string;
  dropdownClassName?: string;
  leftIcon?: ReactNode;
  emptyText?: string;
  showSearchIcon?: boolean;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Chọn hoặc gõ để tìm...",
  ariaLabel,
  id,
  clearValue,
  showClear = true,
  searchable,
  placement = "overlay-down",
  align = "left",
  activeTone = "neutral",
  mono = false,
  size = "sm",
  className = "",
  dropdownClassName = "",
  leftIcon,
  emptyText = "Không tìm thấy kết quả phù hợp.",
  showSearchIcon = false,
}: SearchableSelectProps) {
  const autoId = useId();
  const listboxId = `${id || autoId}-listbox`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const isSearchable = searchable ?? options.length >= 4;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [resolvedAlign, setResolvedAlign] = useState<"left" | "right">(align);
  const [resolvedUp, setResolvedUp] = useState(placement === "overlay-up");
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 639px)").matches
      : false
  );
  const sheetInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const useSheet = isMobile && placement !== "inline";

  useEffect(() => {
    if (!open || !useSheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, useSheet]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    if (!isSearchable || !query.trim()) return options;
    const qNorm = normalizeVi(query);
    if (!qNorm) return options;
    return options.filter((opt) => {
      const hay = normalizeVi(
        `${opt.badge || ""} ${opt.label} ${opt.group || ""} ${opt.searchText || ""}`
      );
      return hay.includes(qNorm);
    });
  }, [options, query, isSearchable]);

  useEffect(() => {
    setResolvedAlign(align);
  }, [align]);

  useEffect(() => {
    setResolvedUp(placement === "overlay-up");
  }, [placement]);

  // Auto-flip horizontal side and vertical direction if the desktop menu would clip
  useEffect(() => {
    if (!open || placement === "inline" || useSheet || !containerRef.current) return;
    const updatePosition = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const margin = 12;
      const estWidth = Math.min(placement === "overlay-up" ? 280 : 320, vw - 32);

      const spaceRightFromLeftEdge = vw - rect.left - margin;
      const spaceLeftFromRightEdge = rect.right - margin;
      if (align === "right" && spaceLeftFromRightEdge < estWidth && spaceRightFromLeftEdge > spaceLeftFromRightEdge) {
        setResolvedAlign("left");
      } else if (align === "left" && spaceRightFromLeftEdge < estWidth && spaceLeftFromRightEdge > spaceRightFromLeftEdge) {
        setResolvedAlign("right");
      } else {
        setResolvedAlign(align);
      }

      // Check vertical space against viewport and nearest scrollable ancestor
      let topBound = 0;
      let bottomBound = window.innerHeight;
      let parent = el.parentElement;
      while (parent) {
        const cs = window.getComputedStyle(parent);
        if (/(auto|scroll)/.test(cs.overflowY)) {
          const pRect = parent.getBoundingClientRect();
          topBound = Math.max(topBound, pRect.top);
          bottomBound = Math.min(bottomBound, pRect.bottom);
          break;
        }
        parent = parent.parentElement;
      }
      const spaceBelow = bottomBound - rect.bottom;
      const spaceAbove = rect.top - topBound;
      const desiredHeight = 232;
      if (placement === "overlay-down" && spaceBelow < desiredHeight && spaceAbove > spaceBelow) {
        setResolvedUp(true);
      } else if (placement === "overlay-up" && spaceAbove < desiredHeight && spaceBelow > spaceAbove) {
        setResolvedUp(false);
      } else {
        setResolvedUp(placement === "overlay-up");
      }
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [open, align, placement, useSheet]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (useSheet) return;
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
        inputRef.current?.blur();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, useSheet]);

  // Keep highlighted option scrolled into view when navigating with arrow keys
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-opt-idx="${activeIdx}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIdx, open]);

  const handleSelect = (opt: SearchableOption) => {
    onChange(opt.value);
    setOpen(false);
    setQuery("");
  };

  const canClear =
    showClear &&
    ((query.trim().length > 0 && open) ||
      (clearValue !== undefined && value !== clearValue && value !== ""));

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuery("");
    setActiveIdx(0);
    if (clearValue !== undefined && !open) {
      onChange(clearValue);
    } else if (clearValue !== undefined && value !== clearValue) {
      onChange(clearValue);
    }
    if (isSearchable) {
      setOpen(true);
      inputRef.current?.focus();
    }
  };

  const toneClass =
    activeTone === "forest"
      ? "border-[#1f4a3c]/50 bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8]"
      : activeTone === "gold"
      ? "border-[#8a6a33]/50 bg-[#f8f3e3] dark:bg-[#272318] text-[#8a6a33] dark:text-[#c9a96e]"
      : "border-[#e4dfd6] dark:border-[#2a2f2b] bg-[#faf8f4] dark:bg-[#161816] text-[#1e1d1a] dark:text-[#ece8e1]";

  const heightClass = size === "xs" ? "min-h-[32px] h-8 text-xs" : "min-h-[38px] h-9 sm:h-[40px] text-xs sm:text-sm";
  const displayValue = selectedOption
    ? selectedOption.badge && !selectedOption.label.startsWith(selectedOption.badge)
      ? `${selectedOption.badge} · ${selectedOption.label}`
      : selectedOption.label
    : "";

  const hasLeftIcon = Boolean(leftIcon) || showSearchIcon;
  const leftPadding = hasLeftIcon ? "pl-8" : "pl-3";
  const rightPadding = canClear ? "pr-12" : "pr-7";

  const alignClass = resolvedAlign === "right" ? "right-0" : "left-0";
  const panelPositionClass =
    placement === "inline"
      ? "mt-1.5 w-full shadow-sm"
      : resolvedUp
      ? `absolute ${alignClass} bottom-full mb-1.5 z-50 shadow-lg min-w-full w-max max-w-[min(280px,calc(100vw-2rem))]`
      : `absolute ${alignClass} top-full mt-1.5 z-40 shadow-lg min-w-full w-max max-w-[min(320px,calc(100vw-2rem))]`;

  // Precompute group headings order
  let lastGroup = "";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {isSearchable && !useSheet ? (
        <div className="relative flex items-center">
          {hasLeftIcon && (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#868178] flex items-center">
              {leftIcon || <Search className="w-3.5 h-3.5" />}
            </span>
          )}
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-label={ariaLabel || placeholder}
            value={open ? query : displayValue}
            placeholder={open ? placeholder : displayValue || placeholder}
            onFocus={() => {
              setOpen(true);
              setQuery("");
              const idx = options.findIndex((o) => o.value === value);
              setActiveIdx(idx >= 0 ? idx : 0);
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
              if (!open) setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                if (!open) {
                  setOpen(true);
                  setActiveIdx(0);
                } else {
                  setActiveIdx((i) =>
                    Math.min(i + 1, Math.max(0, filteredOptions.length - 1))
                  );
                }
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter") {
                if (open && filteredOptions[activeIdx]) {
                  e.preventDefault();
                  handleSelect(filteredOptions[activeIdx]);
                }
              } else if (e.key === "Escape") {
                setOpen(false);
                setQuery("");
                inputRef.current?.blur();
              }
            }}
            className={`w-full rounded-lg border font-medium truncate placeholder:text-[#868178] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40 transition-colors cursor-text ${heightClass} ${leftPadding} ${rightPadding} ${toneClass} ${
              mono ? "font-mono tabular-nums" : ""
            }`}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            {canClear && (
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                aria-label="Xóa lựa chọn"
                className="p-0.5 text-[#868178] hover:text-[#8b2635] dark:hover:text-[#e07b87] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (open) {
                  setOpen(false);
                  setQuery("");
                } else {
                  setOpen(true);
                  inputRef.current?.focus();
                }
              }}
              aria-label={open ? "Thu gọn danh sách" : "Mở danh sách"}
              className="p-0.5 text-[#868178] hover:text-[#1e1d1a] dark:hover:text-[#ece8e1] cursor-pointer"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>
      ) : (
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={ariaLabel || placeholder}
          onClick={() => {
            const next = !open;
            setOpen(next);
            if (next) {
              const idx = options.findIndex((o) => o.value === value);
              setActiveIdx(idx >= 0 ? idx : 0);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActiveIdx((i) =>
                Math.min(i + 1, Math.max(0, filteredOptions.length - 1))
              );
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              setActiveIdx((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && open && filteredOptions[activeIdx]) {
              e.preventDefault();
              handleSelect(filteredOptions[activeIdx]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className={`w-full rounded-lg border font-medium flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40 transition-colors cursor-pointer ${heightClass} ${
            leftIcon ? "pl-2.5 pr-2" : "px-2.5"
          } ${toneClass} ${mono ? "font-mono tabular-nums" : ""}`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            {leftIcon && (
              <span className="text-[#868178] shrink-0 flex items-center">
                {leftIcon}
              </span>
            )}
            <span className="truncate">{displayValue || placeholder}</span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#868178] shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      )}

      {open && !useSheet && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          className={`rounded-lg border border-[#d8d1c5] dark:border-[#323833] bg-[#faf8f4] dark:bg-[#161816] max-h-56 overflow-y-auto overscroll-contain scroll-thin divide-y divide-[#e4dfd6]/60 dark:divide-[#262c27] ${panelPositionClass} ${dropdownClassName}`}
        >
          {filteredOptions.length === 0 ? (
            <p className="px-3 py-2.5 text-xs text-[#868178] text-center">
              {emptyText}
            </p>
          ) : (
            filteredOptions.map((opt, idx) => {
              const showGroup = opt.group && opt.group !== lastGroup;
              if (opt.group) lastGroup = opt.group;
              const isSelected = opt.value === value;
              const isActive = idx === activeIdx;
              return (
                <div key={`${opt.value}-${idx}`}>
                  {showGroup && (
                    <div className="px-3 py-1.5 bg-[#f2efe9] dark:bg-[#202622] text-[10px] font-semibold uppercase tracking-wide text-[#5c5952] dark:text-[#9c9890] sticky top-0">
                      {opt.group}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    data-opt-idx={idx}
                    aria-selected={isSelected}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => handleSelect(opt)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8] font-medium"
                        : isActive
                        ? "bg-[#f2efe9] dark:bg-[#222723] text-[#1e1d1a] dark:text-[#ece8e1]"
                        : "text-[#1e1d1a] dark:text-[#d6d1c7] hover:bg-[#f2efe9] dark:hover:bg-[#222723]"
                    }`}
                  >
                    <span className="min-w-0 flex items-baseline gap-2 pr-1">
                      {opt.badge && (
                        <span className="font-mono text-[11px] text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                          {opt.badge}
                        </span>
                      )}
                      <span
                        className={`leading-snug ${
                          mono ? "font-mono tabular-nums" : ""
                        }`}
                      >
                        {opt.label}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {open &&
        useSheet &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 backdrop-blur-[1.5px]"
            onClick={() => {
              setOpen(false);
              setQuery("");
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel || placeholder}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[78vh] flex flex-col rounded-t-2xl border-t border-[#e4dfd6] dark:border-[#2e342f] bg-[#faf8f4] dark:bg-[#191c1a] shadow-2xl pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
            >
              <div
                aria-hidden="true"
                className="mx-auto mt-2.5 mb-1 w-10 h-1 rounded-full bg-[#d8d1c5] dark:bg-[#3a403b] shrink-0"
              />
              <div className="px-4 py-2.5 flex items-center justify-between gap-2 border-b border-[#e4dfd6]/80 dark:border-[#262c27] shrink-0">
                <p className="font-serif text-base font-semibold text-[#1e1d1a] dark:text-[#ece8e1] truncate">
                  {ariaLabel || placeholder}
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  {clearValue !== undefined && value !== clearValue && value !== "" && (
                    <button
                      type="button"
                      onClick={() => {
                        onChange(clearValue);
                        setQuery("");
                        setOpen(false);
                      }}
                      className="px-2 py-1 text-xs font-medium text-[#8b2635] dark:text-[#e07b87] cursor-pointer"
                    >
                      Bỏ lọc
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    aria-label="Đóng danh sách"
                    className="p-1.5 rounded-lg text-[#5c5952] dark:text-[#a8a49c] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isSearchable && (
                <div className="px-4 py-2.5 border-b border-[#e4dfd6]/60 dark:border-[#262c27] shrink-0">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 text-[#868178] pointer-events-none absolute left-3" />
                    <input
                      ref={sheetInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setActiveIdx(0);
                      }}
                      placeholder="Gõ để tìm nhanh..."
                      className="w-full h-10 pl-9 pr-9 rounded-xl border border-[#e4dfd6] dark:border-[#2e342f] bg-white dark:bg-[#141715] text-sm text-[#1e1d1a] dark:text-[#ece8e1] placeholder:text-[#868178] focus:outline-none focus:ring-2 focus:ring-[#1f4a3c]/40"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Xóa từ khóa"
                        className="absolute right-2.5 p-1 text-[#868178] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div
                ref={listRef}
                id={listboxId}
                role="listbox"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#e4dfd6]/60 dark:divide-[#262c27]"
              >
                {filteredOptions.length === 0 ? (
                  <p className="px-4 py-8 text-sm text-[#868178] text-center">
                    {emptyText}
                  </p>
                ) : (
                  (() => {
                    let sheetGroup = "";
                    return filteredOptions.map((opt, idx) => {
                      const showGroup = opt.group && opt.group !== sheetGroup;
                      if (opt.group) sheetGroup = opt.group;
                      const isSelected = opt.value === value;
                      return (
                        <div key={`sheet-${opt.value}-${idx}`}>
                          {showGroup && (
                            <div className="px-4 py-2 bg-[#f2efe9] dark:bg-[#202622] text-[10.5px] font-semibold uppercase tracking-wide text-[#5c5952] dark:text-[#9c9890] sticky top-0">
                              {opt.group}
                            </div>
                          )}
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelect(opt)}
                            className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-sm transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-[#f4f7f5] dark:bg-[#1a221e] text-[#1f4a3c] dark:text-[#89bda8] font-medium"
                                : "text-[#1e1d1a] dark:text-[#e6dfd5] active:bg-[#f2efe9] dark:active:bg-[#222723]"
                            }`}
                          >
                            <span className="min-w-0 flex items-baseline gap-2.5">
                              {opt.badge && (
                                <span className="font-mono text-xs text-[#8a6a33] dark:text-[#c9a96e] shrink-0">
                                  {opt.badge}
                                </span>
                              )}
                              <span
                                className={`leading-snug ${
                                  mono ? "font-mono tabular-nums" : ""
                                }`}
                              >
                                {opt.label}
                              </span>
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 shrink-0 text-[#1f4a3c] dark:text-[#89bda8]" />
                            )}
                          </button>
                        </div>
                      );
                    });
                  })()
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
