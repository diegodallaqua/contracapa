import { EmptyState, ErrorState, Loading, StatusMessage } from '@/shared/components/feedback';
import type { Resource } from '@/shared/hooks/use-resource';
import { pluralize } from '@/shared/lib/format';
import type { Comment, Discussion as DiscussionData } from '../comments.api';
import { CommentCard } from './comment-card';
import { ReaderMark } from './discussion-marks';
import { DiscussionSkeleton } from './discussion-skeleton';
import { LockedCard } from './locked-card';

const MAX_LOCKED_CARDS = 5;

interface DiscussionProps {
  discussion: Resource<DiscussionData>;
  /** Where the reader is, which divides the list in two. */
  currentPage: number;
  /** Result of the last action, such as a comment that has just been published. */
  message: string;
  onEdit: (comment: Comment) => void;
  onDelete: (comment: Comment) => void;
  onReport: (comment: Comment) => void;
}

export function Discussion({
  discussion,
  currentPage,
  message,
  onEdit,
  onDelete,
  onReport,
}: DiscussionProps) {
  const { data, error, reload } = discussion;

  function renderComments() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!data) {
      return (
        <Loading label="Carregando os comentários…">
          <DiscussionSkeleton />
        </Loading>
      );
    }

    const { comments, lockedCount } = data;
    if (comments.length + lockedCount === 0) return <EmptyDiscussion />;

    const hiddenCards = lockedCount - MAX_LOCKED_CARDS;
    // Only the comments that the reader wrote can be ahead of the page where the reader is.
    const isAhead = ({ isOwn, page }: Comment) => isOwn && page > currentPage;

    const renderComment = (comment: Comment) => (
      <CommentCard
        key={comment.id}
        comment={comment}
        onEdit={() => onEdit(comment)}
        onDelete={() => onDelete(comment)}
        onReport={() => onReport(comment)}
      />
    );

    return (
      <>
        {comments.filter((comment) => !isAhead(comment)).map(renderComment)}
        <ReaderMark page={currentPage} />
        {comments.filter(isAhead).map(renderComment)}
        {Array.from({ length: Math.min(lockedCount, MAX_LOCKED_CARDS) }, (_, index) => (
          <LockedCard key={index} />
        ))}
        {hiddenCards > 0 && (
          <p className="text-center text-body-md text-on-surface-muted">
            E mais {pluralize(hiddenCards, 'comentário bloqueado', 'comentários bloqueados')}.
          </p>
        )}
      </>
    );
  }

  return (
    <section
      aria-label="Comentários do clube"
      className="flex min-w-0 flex-col gap-4 lg:col-span-8"
    >
      <div>
        <StatusMessage className="mb-8 lg:mb-4">{message}</StatusMessage>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-outline-variant lg:border-b lg:pb-1">
          <h2 className="font-display text-headline-md lg:text-headline-lg">
            Discussões da leitura
          </h2>
          {data && (
            <span aria-live="polite" className="text-label-md text-on-surface-muted tabular-nums">
              {pluralize(data.comments.length, 'liberado', 'liberados')} ·{' '}
              {pluralize(data.lockedCount, 'bloqueado', 'bloqueados')}
            </span>
          )}
        </div>
      </div>
      {renderComments()}
    </section>
  );
}

function EmptyDiscussion() {
  return (
    <EmptyState icon="edit_note" title="Ninguém comentou este livro ainda">
      Que tal registrar a primeira impressão? Seu comentário só aparece para quem já chegou à página
      que você indicar.
    </EmptyState>
  );
}
