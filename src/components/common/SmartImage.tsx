import React, { useEffect, useState } from 'react';
import { Sun } from 'lucide-react';
import { getMediaFile } from '../../data/mediaStore';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
  priority?: boolean;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
  priority = false,
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(() =>
    src && !src.startsWith('idb:') ? src : null
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!src) {
      setResolvedSrc(null);
      return;
    }
    if (!src.startsWith('idb:')) {
      setResolvedSrc(src);
      return;
    }
    getMediaFile(src).then((data) => {
      if (active) {
        if (data) setResolvedSrc(data);
        else setFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!src || failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F4F6] via-[#E5ECE9] to-[#DCE8E3] text-[#064E3B]/70 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sun className="h-7 w-7 opacity-60" strokeWidth={1.6} />
        {fallbackText && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-[#064E3B]/75 line-clamp-1">
            {fallbackText}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
