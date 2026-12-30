import type { ReactNode } from 'react';

interface SceneProps {
  /** Layout of what is on the stage. */
  className: string;
  children: ReactNode;
}

/**
 * Part of the first page that rests on the screen while the page scrolls. The background never
 * moves: only what has the `piece` style comes and goes, in the order of its `--order`.
 */
export function Scene({ className, children }: SceneProps) {
  return (
    <section className="scene">
      <div className={`stage mx-auto max-w-6xl px-5 py-14 md:px-6 ${className}`}>{children}</div>
    </section>
  );
}

interface FeatureProps {
  title: string;
  description: string;
  /** Puts the picture under the text, from one side of the page to the other. */
  isWide?: boolean;
  /** The picture. */
  children: ReactNode;
}

/** Scene that tells one thing that the club does, next to a picture of it. */
export function Feature({ title, description, isWide = false, children }: FeatureProps) {
  return (
    <Scene
      className={`grid grid-cols-1 content-center gap-10 ${
        isWide ? 'lg:gap-[min(3.5rem,6svh)]' : 'lg:grid-cols-[4fr_5fr] lg:items-center lg:gap-20'
      }`}
    >
      <div className={isWide ? 'grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-20' : 'grid gap-4'}>
        <h2 className="piece font-display text-display-lg text-balance lg:text-display-xl">
          {title}
        </h2>
        <p className="piece max-w-prose text-body-lg text-pretty text-on-surface-muted [--order:1]">
          {description}
        </p>
      </div>
      {children}
    </Scene>
  );
}
