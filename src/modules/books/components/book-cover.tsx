import { useState } from 'react';
import { ClothCover } from '@/shared/components/cloth-cover';
import { Icon } from '@/shared/components/icon';

interface BookCoverProps {
  coverUrl: string | null;
  /** Where it is large enough, a book without a cover is bound in cloth, with its title printed. */
  title?: string;
  className: string;
}

/** Decorative, because the title is always written next to it. */
export function BookCover({ coverUrl, title, className }: BookCoverProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const frame = `shrink-0 rounded-sm border border-outline-variant bg-surface-container ${className}`;

  if (coverUrl && coverUrl !== brokenUrl) {
    return (
      <img
        src={coverUrl}
        alt=""
        loading="lazy"
        className={`object-cover ${frame}`}
        onError={() => setBrokenUrl(coverUrl)}
      />
    );
  }

  if (title) {
    return (
      <div aria-hidden="true" className={`shrink-0 overflow-hidden rounded-sm ${className}`}>
        <ClothCover className="size-full">
          <span className="line-clamp-5 font-display text-[11cqw] leading-tight font-bold text-balance wrap-anywhere">
            {title}
          </span>
        </ClothCover>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${frame}`}>
      <Icon name="menu_book" className="size-6 text-on-surface-muted" />
    </div>
  );
}
