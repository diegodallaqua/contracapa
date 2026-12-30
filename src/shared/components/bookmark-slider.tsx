import type { ComponentProps } from 'react';

interface BookmarkSliderProps extends Pick<ComponentProps<'input'>, 'id' | 'aria-label'> {
  page: number;
  numberOfPages: number;
  onChange: (page: number) => void;
}

/** Bookmark to drag along the pages of a book. It needs a label. */
export function BookmarkSlider({ page, numberOfPages, onChange, ...props }: BookmarkSliderProps) {
  const progress = (page - 1) / Math.max(numberOfPages - 1, 1);

  return (
    <div className="group relative flex w-full items-center">
      {/* It shows the focus, because the area that answers to the finger goes over the text around. */}
      <div className="absolute inset-x-0 h-2 overflow-hidden rounded-full bg-outline-variant outline-offset-2 outline-primary group-has-focus-visible:outline-2">
        <div style={{ width: `${progress * 100}%` }} className="h-full bg-accent" />
      </div>
      <input
        type="range"
        min={1}
        max={numberOfPages}
        value={page}
        aria-valuetext={`Página ${page} de ${numberOfPages}`}
        onChange={(event) => onChange(Number(event.target.value))}
        className="relative bookmark-slider w-full outline-none"
        {...props}
      />
    </div>
  );
}
