import { useState } from 'react';
import { ItemAction } from '@/shared/components/item-action';
import { ConfirmDialog } from '@/shared/components/modal';
import { formatDate, pluralize, toPercent } from '@/shared/lib/format';
import { deleteComment, dismissReports, listComments, type ModeratedComment } from './admin.api';
import { AdminItem, AdminList } from './components/admin-list';
import { AdminPage } from './components/admin-page';
import { CommentDialog } from './components/comment-dialog';
import { useAdminList } from './use-admin-list';

type OpenDialog =
  | { type: 'form'; comment?: ModeratedComment }
  | { type: 'delete' | 'dismiss'; comment: ModeratedComment };

export function CommentsAdminPage() {
  const [isOnlyReported, setIsOnlyReported] = useState(false);
  const list = useAdminList(`admin-comments:${isOnlyReported}`, (query, signal) =>
    listComments({ ...query, reported: isOnlyReported }, signal),
  );
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  return (
    <AdminPage title="Comentários">
      <AdminList
        list={list}
        searchLabel="Buscar por texto, leitor ou livro"
        createLabel="Novo comentário"
        emptyMessage="Nenhum comentário encontrado."
        filter={
          <label className="inline-flex min-h-12 items-center gap-2 text-label-md">
            <input
              type="checkbox"
              checked={isOnlyReported}
              onChange={(event) => {
                setIsOnlyReported(event.target.checked);
                list.setPage(1);
              }}
              className="size-5 accent-primary"
            />
            Só denunciados
          </label>
        }
        onCreate={() => setDialog({ type: 'form' })}
      >
        {(comment) => (
          <AdminItem
            key={comment.id}
            name={`comentário de ${comment.reading.readerName}`}
            extraAction={
              comment.reportCount > 0 && (
                <ItemAction
                  icon="check_circle"
                  label="Descartar denúncias"
                  target={`do comentário de ${comment.reading.readerName}`}
                  onClick={() => setDialog({ type: 'dismiss', comment })}
                />
              )
            }
            onEdit={() => setDialog({ type: 'form', comment })}
            onDelete={() => setDialog({ type: 'delete', comment })}
          >
            <CommentSummary comment={comment} />
          </AdminItem>
        )}
      </AdminList>

      {dialog?.type === 'form' && (
        <CommentDialog comment={dialog.comment} onSaved={list.refresh} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Excluir comentário?"
          description={`O comentário de ${dialog.comment.reading.readerName} deixa de aparecer para todos os leitores. Não é possível desfazer.`}
          confirmLabel="Excluir comentário"
          onConfirm={async () => {
            await deleteComment(dialog.comment.id);
            list.refresh('Comentário excluído.');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'dismiss' && (
        <ConfirmDialog
          title="Descartar denúncias?"
          description="O comentário volta a aparecer para quem o denunciou, seguindo a regra de progresso."
          confirmLabel="Descartar denúncias"
          onConfirm={async () => {
            await dismissReports(dialog.comment.id);
            list.refresh('Denúncias descartadas.');
          }}
          onClose={closeDialog}
        />
      )}
    </AdminPage>
  );
}

function CommentSummary({ comment }: { comment: ModeratedComment }) {
  const { reading, page, position, createdAt, reportCount, text } = comment;

  return (
    <div className="flex flex-col gap-1">
      <h2 className="font-display text-title-md wrap-anywhere">
        {reading.readerName} em {reading.bookTitle}
      </h2>
      <p className="flex flex-wrap items-baseline gap-x-2 text-label-sm text-on-surface-muted">
        <span className="font-mono text-mono-sm text-primary tabular-nums">
          Pág. {page} de {reading.numberOfPages} ({toPercent(position)}%)
        </span>
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        {reportCount > 0 && (
          <strong className="rounded-sm bg-accent-surface px-2 py-0.5 text-on-surface">
            {pluralize(reportCount, 'denúncia', 'denúncias')}
          </strong>
        )}
      </p>
      <p className="max-w-prose text-body-md wrap-anywhere whitespace-pre-line">{text}</p>
    </div>
  );
}
