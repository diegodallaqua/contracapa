import type { ReactNode } from 'react';
import corner from '../images/corner.webp';

const CORNERS = [
  'top-0 left-0',
  'top-0 right-0 -scale-x-100',
  'bottom-0 left-0 -scale-y-100',
  'right-0 bottom-0 -scale-100',
];

/** Cover of a book bound in green cloth, with golden branches stamped on its corners. */
export function ClothCover({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div
      className={`@container text-center text-on-cover cloth [&_:focus-visible]:outline-on-cover ${className}`}
    >
      <div className="relative flex size-full p-[4cqw]">
        {CORNERS.map((position) => (
          <img
            key={position}
            src={corner}
            alt=""
            width={440}
            height={440}
            className={`absolute m-[4cqw] size-[30cqw] ${position}`}
          />
        ))}
        <div className="relative flex w-full flex-col items-center justify-center rounded-sm border border-on-cover/25 px-[2cqw]">
          {children}
        </div>
      </div>
    </div>
  );
}
