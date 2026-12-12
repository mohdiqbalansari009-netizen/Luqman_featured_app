import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ArchivalImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClass?: string;
}

export function ArchivalImage({
  src,
  alt,
  caption,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ArchivalImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`flex flex-col ${className}`}>
      <div
        className={`relative w-full overflow-hidden border border-[#1C1917]/12 bg-[#EFEAE0] ${aspectClass}`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F3EFE7] to-[#E6DFD2] p-8 text-center">
            <BookOpen className="h-8 w-8 text-[#14532D]/70" strokeWidth={1.5} />
            <p className="font-editorial max-w-xs text-sm text-[#44403C]">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-[#57534E]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
