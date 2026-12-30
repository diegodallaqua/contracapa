import { useRef, useState } from 'react';
import { Icon } from '@/shared/components/icon';
import { useIsDesktop } from '@/shared/hooks/use-media-query';
import { useIsOnScreen } from '@/shared/hooks/use-is-on-screen';
import { wallCovers } from '../wall-covers';

/** Near columns are bigger, clearer and faster than the ones behind them, which gives depth. */
const NEAR = 'scale-106 [--turn:46s]';
const MIDDLE = 'opacity-80 [--turn:55s]';
const FAR = 'scale-94 opacity-60 [--turn:64s]';

/** From left to right. The last ones only appear when the screen has room for them. */
const COLUMNS = [
  MIDDLE,
  NEAR,
  FAR,
  `${MIDDLE} max-md:hidden`,
  NEAR,
  FAR,
  `${NEAR} max-2xl:hidden`,
  `${MIDDLE} max-2xl:hidden`,
];
const COLUMNS_ON_PHONES = 4;

/** From this one on, the covers start to appear again. */
const DIFFERENT_COLUMNS = 6;

/** Tilted wall of covers that never stops climbing and descending, unless the visitor asks. */
export function CoverWall() {
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const isDesktop = useIsDesktop();
  const [isPaused, setIsPaused] = useState(false);

  return (
    <>
      <div
        ref={ref}
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden opacity-(--wall-opacity)"
      >
        <div className="absolute top-1/2 left-1/2 grid h-[calc(100%+18vw)] w-[calc(100%+18vh)] -translate-1/2 -rotate-10 grid-cols-3 gap-3 md:grid-cols-4 md:gap-5 lg:grid-cols-6 2xl:grid-cols-8">
          {COLUMNS.slice(0, isDesktop ? undefined : COLUMNS_ON_PHONES).map((look, column) => (
            <div key={column} className={look}>
              <div
                style={{ animationPlayState: isPaused || !isOnScreen ? 'paused' : 'running' }}
                className={`animate-climb ${column % 2 ? '[animation-direction:reverse]' : ''}`}
              >
                <Covers column={column} />
                <Covers column={column} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-label={isPaused ? 'Mover as capas' : 'Parar as capas'}
        onClick={() => setIsPaused(!isPaused)}
        className="absolute right-5 bottom-5 z-10 inline-flex size-11 items-center justify-center rounded-full border border-outline-variant bg-surface transition-colors hover:bg-surface-container motion-reduce:hidden"
      >
        <Icon name={isPaused ? 'play_arrow' : 'pause'} />
      </button>
    </>
  );
}

function Covers({ column }: { column: number }) {
  return wallCovers
    .filter((_, index) => index % DIFFERENT_COLUMNS === column % DIFFERENT_COLUMNS)
    .map((url) => (
      <img
        key={url}
        src={url}
        alt=""
        width={384}
        height={572}
        decoding="async"
        fetchPriority="low"
        className="mb-3 h-auto w-full rounded-sm bg-surface-container md:mb-5"
      />
    ));
}
