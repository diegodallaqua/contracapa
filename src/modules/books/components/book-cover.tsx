import { useState } from 'react';
import { Icon } from '@/shared/components/icon';

interface BookCoverProps {
  coverUrl: string | null;
  className: string;
}

/** Decorative, because the title is always written next to it. */
export function BookCover({ coverUrl, className }: BookCoverProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const frame = `shrink-0 rounded-sm border border-outline-variant bg-surface-container ${className}`;

  if (!coverUrl || coverUrl === brokenUrl) {
    return (
      <div className={`flex items-center justify-center ${frame}`}>
        <Icon name="menu_book" className="size-6 text-on-surface-muted" />
      </div>
    );
  }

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
