import { useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  deleteComment,
  getDiscussion,
  reportComment,
  type Comment,
} from '@/modules/comments/comments.api';
import { CommentDialog } from '@/modules/comments/components/comment-dialog';
import { Discussion } from '@/modules/comments/components/discussion';
import { DiscussionSkeleton } from '@/modules/comments/components/discussion-skeleton';
import { useDiscussionUpdates } from '@/modules/comments/use-discussion-updates';
import { useUnlockedComments } from '@/modules/comments/use-unlocked-comments';
import { ErrorState, Loading, Placeholder } from '@/shared/components/feedback';
import { HeaderBar } from '@/shared/components/header-bar';
import { Icon } from '@/shared/components/icon';
import { ConfirmDialog } from '@/shared/components/modal';
import { Page } from '@/shared/components/page';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { useResource } from '@/shared/hooks/use-resource';
import { pluralize } from '@/shared/lib/format';
import { ProgressDialog } from './components/progress-dialog';
import { ReadingSummary } from './components/reading-summary';
import { getReading, type Reading } from './readings.api';

type OpenDialog =
  | { type: 'progress' }
  | { type: 'comment'; comment?: Comment }
  | { type: 'delete' | 'report'; comment: Comment };

export function ReadingPage() {
  const id = Number(useParams().readingId);
  const {
    data: reading,
    error,
    reload,
    setData,
  } = useResource(`reading:${id}`, (signal) => getReading(id, signal));

  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderBar>
        <Link
          to="/estante"
          viewTransition
          className="inline-flex min-h-11 items-center gap-1 text-label-lg text-primary hover:underline"
        >
          <Icon name="arrow_back" />
          <span>
            <span className="hidden lg:inline">Voltar para </span>Minha estante
          </span>
        </Link>
        <ThemeToggle isCompactOnPhones />
      </HeaderBar>

      <Page
        title={reading?.book.title ?? 'Livro'}
        className="mx-auto flex max-w-3xl flex-1 flex-col gap-8 px-5 py-6 md:px-6 md:py-8 lg:grid lg:max-w-6xl lg:grid-cols-12 lg:items-start"
      >
        {error && (
          <div className="lg:col-span-12">
            <ErrorState message={error} onRetry={reload} />
          </div>
        )}
        {!reading && !error && (
          <div className="lg:col-span-12">
            <ReadingLoading />
          </div>
        )}
        {reading && <ReadingDetails reading={reading} onChange={setData} />}
      </Page>
    </div>
  );
}

function ReadingLoading() {
  return (
    <Loading label="Abrindo o livro…">
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface p-6 lg:col-span-4">
          <Placeholder className="h-36 w-24 lg:h-48 lg:w-32" />
          <Placeholder className="h-9 w-3/4" />
          <Placeholder className="h-5 w-1/2" />
          <Placeholder className="h-2.5" />
          <Placeholder className="h-11" />
          <Placeholder className="h-11" />
        </div>
        <div className="lg:col-span-8">
          <Placeholder className="mb-4 h-9 w-1/2" />
          <DiscussionSkeleton />
        </div>
      </div>
    </Loading>
  );
}

interface ReadingDetailsProps {
  reading: Reading;
  onChange: (reading: Reading) => void;
}

function ReadingDetails({ reading, onChange }: ReadingDetailsProps) {
  const discussion = useResource(`discussion:${reading.id}`, (signal) =>
    getDiscussion(reading.id, signal),
  );
  useDiscussionUpdates(reading.id, discussion.refresh);
  const { unlocked, unlockComments } = useUnlockedComments(discussion);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [message, setMessage] = useState('');
  const [wasSaved, setWasSaved] = useState(false);
  const closeDialog = () => setDialog(null);

  function openDialog(nextDialog: OpenDialog) {
    setMessage('');
    setWasSaved(false);
    setDialog(nextDialog);
  }

  /** The server decides again what this reader can see. */
  function refreshDiscussion(nextMessage: string) {
    setMessage(nextMessage);
    discussion.reload();
  }

  return (
    <>
      <ReadingSummary
        reading={reading}
        wasSaved={wasSaved}
        onUpdateProgress={() => openDialog({ type: 'progress' })}
        onComment={() => openDialog({ type: 'comment' })}
      />
      <Discussion
        discussion={discussion}
        currentPage={reading.currentPage}
        unlocked={unlocked}
        message={message}
        onComment={() => openDialog({ type: 'comment' })}
        onEdit={(comment) => openDialog({ type: 'comment', comment })}
        onDelete={(comment) => openDialog({ type: 'delete', comment })}
        onReport={(comment) => openDialog({ type: 'report', comment })}
      />

      {dialog?.type === 'progress' && (
        <ProgressDialog
          reading={reading}
          description={`${reading.book.title} · edição de ${pluralize(reading.numberOfPages, 'página', 'páginas')}`}
          hint="Ao avançar, comentários até a nova página são liberados automaticamente."
          onSaved={(saved) => {
            onChange(saved);
            setWasSaved(true);
            unlockComments();
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'comment' && (
        <CommentDialog
          reading={reading}
          comment={dialog.comment}
          onSaved={() =>
            refreshDiscussion(dialog.comment ? 'Comentário atualizado.' : 'Comentário publicado.')
          }
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="Excluir comentário?"
          description="Ele deixa de aparecer para todos os leitores. Não é possível desfazer."
          confirmLabel="Excluir comentário"
          onConfirm={async () => {
            await deleteComment(dialog.comment.id);
            refreshDiscussion('Comentário excluído.');
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'report' && (
        <ConfirmDialog
          title="Denunciar spoiler?"
          description="Este comentário será ocultado temporariamente para revisão caso revele acontecimentos de páginas posteriores à indicada."
          confirmLabel="Confirmar denúncia"
          onConfirm={async () => {
            await reportComment(dialog.comment.id);
            refreshDiscussion(
              'Denúncia registrada. O comentário foi encaminhado para revisão de spoiler.',
            );
          }}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
