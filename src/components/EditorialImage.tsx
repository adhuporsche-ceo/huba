import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { FullSizeImageLink } from './FullSizeImageLink';

interface EditorialImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  aspectClass?: string;
  fit?: 'cover' | 'contain';
  draggable?: boolean;
}

export function EditorialImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  aspectClass = 'aspect-[4/3]',
  fit = 'cover',
  draggable,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden border border-[#E8E5DF] bg-[#F5F2EA] px-6 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="mb-3 h-7 w-7 text-[#737373]" strokeWidth={1.25} aria-hidden="true" />
        <span className="font-serif text-base italic text-[#525252]">{fallbackTitle}</span>
        <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#737373]">
          The Inkline Archive
        </span>
      </div>
    );
  }

  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div className={`relative overflow-hidden bg-[#F0EEE8] ${aspectClass} ${className}`}>
      <FullSizeImageLink
        src={src}
        alt={alt}
        draggable={draggable}
        onError={() => setHasError(true)}
        className={`h-full w-full ${fitClass} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
      />
    </div>
  );
}
