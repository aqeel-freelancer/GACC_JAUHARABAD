import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  caption?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  loading = 'lazy',
  caption,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`relative overflow-hidden ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={imgClassName}
        />
      ) : (
        <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1830] via-[#153E75] to-[#087F5B]/80 text-white p-6 text-center">
          <Landmark className="w-8 h-8 text-[#D4AF37] mb-3" />
          <span className="font-serif text-base text-white/95 max-w-xs">{alt}</span>
        </div>
      )}
      {caption && (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-[#0B1830]/60 dark:text-[#F5F7FA]/60 font-serif italic">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
