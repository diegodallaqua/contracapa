/** Ribbon at the top of a card, the visual signature of the club. */
export function Bookmark({ className = 'h-7 w-5' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-0 right-6 rounded-b-sm bg-accent ${className}`}
    />
  );
}
