import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#3a2f22] text-[#faf8f4] text-xs font-medium shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#c9a96e]" />
      <span>Đang đọc ngoại tuyến · Dữ liệu đã lưu sẵn trên máy</span>
    </div>
  );
}
