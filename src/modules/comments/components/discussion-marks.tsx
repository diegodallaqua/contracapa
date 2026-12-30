const MARK =
  'flex items-center gap-2 text-label-md after:h-px after:flex-1 after:bg-outline-variant';

/** Where the reader is. What comes after it is still ahead. */
export function ReaderMark({ page }: { page: number }) {
  return (
    <p className={MARK}>
      <span aria-hidden="true" className="h-6 w-3.5 bg-accent ribbon" />
      Você está na pág. {page}
    </p>
  );
}
