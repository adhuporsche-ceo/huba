import type { SyntheticEvent } from 'react';
import { sanitizeMediaUrl } from '../utils/platform';

interface FullSizeImageLinkProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  draggable?: boolean;
  onError?: (event: SyntheticEvent<HTMLImageElement>) => void;
}

export function FullSizeImageLink({
  src,
  alt,
  className = '',
  loading = 'lazy',
  draggable,
  onError,
}: FullSizeImageLinkProps) {
  const fullSizeUrl = sanitizeMediaUrl(src);

  const image = (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={onError}
    />
  );

  if (!fullSizeUrl) return image;

  const viewerUrl = `/image-viewer.html?src=${encodeURIComponent(fullSizeUrl)}&alt=${encodeURIComponent(alt)}`;

  return (
    <a
      href={viewerUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open full-size image in a new page: ${alt}`}
      title="Open full-size image in a new page"
      className="block h-full w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
    >
      {image}
    </a>
  );
}
