import { Link } from 'react-router';
import { FrontCover } from '@/modules/story/components/front-cover';
import { ButtonLink } from '@/shared/components/button';
import { Scene } from './scene';

/**
 * The page ends with a closed book, the same one that opens in the story. On wide screens, it fits
 * between the header and the footer.
 */
export function ClosingBook() {
  return (
    <Scene className="grid content-center justify-items-center gap-12 lg:grid-cols-[5fr_4fr] lg:items-center lg:gap-20 lg:py-8">
      <div className="flex flex-col items-start gap-8">
        <h2 className="piece font-display text-display-lg text-balance md:text-display-2xl">
          Toda boa história merece ser descoberta na hora certa.
        </h2>
        <div className="piece [--order:1]">
          <ButtonLink to="/historia" viewTransition size="extraLarge">
            Entenda o porquê
          </ButtonLink>
        </div>
      </div>
      {/* The button already says where it leads, so only the mouse and the finger find the book. */}
      <Link
        to="/historia"
        viewTransition
        aria-hidden="true"
        tabIndex={-1}
        className="piece [--order:2]"
      >
        <FrontCover className="aspect-[18/25] w-64 rotate-3 book-shadow md:w-80 lg:w-[min(24rem,(100svh-12rem)*0.72)]" />
      </Link>
    </Scene>
  );
}
