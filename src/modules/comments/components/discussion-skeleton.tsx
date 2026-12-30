import { Placeholder } from '@/shared/components/feedback';

/** Outline of the first comments, for while they do not arrive. */
export function DiscussionSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="flex flex-col gap-3 rounded-md border border-outline-variant bg-surface p-6"
        >
          <Placeholder className="h-5 w-1/3" />
          <Placeholder className="h-4" />
          <Placeholder className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}
