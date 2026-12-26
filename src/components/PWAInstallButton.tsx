import { useState } from "react";
import { Download, Share, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1f4a3c]/40 dark:border-[#78ad98]/40 text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Cài về máy (đọc ngoại tuyến)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#1f4a3c]/40 dark:border-[#78ad98]/40 text-[#1f4a3c] dark:text-[#89bda8] hover:bg-[#f2efe9] dark:hover:bg-[#232724] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-3.5 h-3.5" />
          <span>Cài lên iPad / iPhone</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl bg-[#faf8f4] dark:bg-[#1b1f1c] border border-[#e4dfd6] dark:border-[#2a2f2b] p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl font-semibold text-[#1e1d1a] dark:text-[#ece8e1]">
                  Cài Tuệ Giác lên màn hình chính
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng hướng dẫn"
                  className="p-1 text-[#5c5952] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#5c5952] dark:text-[#b4b0a8] leading-relaxed list-decimal pl-5">
                <li>
                  Chạm nút <strong>Chia sẻ (Share)</strong> trên thanh công cụ
                  Safari.
                </li>
                <li>
                  Cuộn xuống chọn{" "}
                  <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong>.
                </li>
                <li>
                  Mở ứng dụng từ biểu tượng Tuệ Giác để đọc kinh gọn gàng cả khi
                  ngoại tuyến.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-lg bg-[#1f4a3c] dark:bg-[#2f6b57] text-[#faf8f4] text-sm font-medium cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
