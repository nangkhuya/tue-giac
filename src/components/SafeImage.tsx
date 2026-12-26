import { useState } from "react";
import { Leaf } from "lucide-react";

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = "",
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#ede9e0] to-[#dfd9cc] dark:from-[#232724] dark:to-[#1b1f1c] text-[#5c5952] dark:text-[#a8a49c] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-6 h-6 opacity-50 mb-2" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="text-xs font-serif tracking-wide opacity-75 px-4 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
