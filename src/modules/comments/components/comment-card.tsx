import { ItemAction } from '@/shared/components/item-action';
import { formatDate, toPercent } from '@/shared/lib/format';
import type { Comment } from '../comments.api';

interface CommentCardProps {
  comment: Comment;
  onEdit: () => void;
  onDelete: () => void;
  onReport: () => void;
}

export function CommentCard({ comment, onEdit, onDelete, onReport }: CommentCardProps) {
  const { authorName, isOwn, position, createdAt, text } = comment;

  return (
    <article className="flex animate-enter flex-col gap-2 rounded-md border border-outline-variant bg-surface p-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3 className="font-display text-title-md wrap-anywhere">{authorName}</h3>
          <span className="font-mono text-mono-sm text-primary tabular-nums">
            {toPercent(position)}% do livro
          </span>
          <time dateTime={createdAt} className="text-label-sm text-on-surface-muted">
            {formatDate(createdAt)}
          </time>
        </div>
        <div className="flex shrink-0">
          {isOwn ? (
            <>
              <ItemAction icon="edit" label="Editar" target="meu comentário" onClick={onEdit} />
              <ItemAction
                icon="delete"
                label="Excluir"
                target="meu comentário"
                variant="danger"
                onClick={onDelete}
              />
            </>
          ) : (
            <ItemAction
              icon="flag"
              label="Denunciar"
              target={`spoiler no comentário de ${authorName}`}
              variant="danger"
              onClick={onReport}
            />
          )}
        </div>
      </header>
      <p className="max-w-prose text-body-md text-pretty wrap-anywhere whitespace-pre-line">
        {text}
      </p>
    </article>
  );
}
