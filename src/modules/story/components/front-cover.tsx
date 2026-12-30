import type { ReactNode } from 'react';
import { ClothCover } from '@/shared/components/cloth-cover';
import emblem from '@/shared/images/emblem.webp';

interface FrontCoverProps {
  /** The title is only a heading in the page of the story. */
  title?: 'h1' | 'p';
  className?: string;
  children?: ReactNode;
}

/**
 * Cover of the book with the story. All that is printed on it follows its width, so that the small
 * book at the end of the first page can grow into the one that opens.
 */
export function FrontCover({ title: Title = 'p', className = '', children }: FrontCoverProps) {
  return (
    <ClothCover className={`[view-transition-name:front-cover] *:pl-[11cqw] ${className}`}>
      <img src={emblem} alt="" width={520} height={520} className="mb-[5cqw] size-[34cqw]" />
      <Title className="mb-[3cqw] font-display text-[9cqw] leading-[1.15] font-bold tracking-[-0.015em] text-balance">
        A história por trás do Contracapa
      </Title>
      <p className="font-display text-[4.8cqw] leading-normal text-balance">
        Ela começa com um livro que ainda nem havia sido comprado
      </p>
      {children}
    </ClothCover>
  );
}
