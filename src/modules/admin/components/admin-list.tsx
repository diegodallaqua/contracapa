import type { ReactNode } from 'react';
import { Button } from '@/shared/components/button';
import { ErrorState, Loading, Placeholder, StatusMessage } from '@/shared/components/feedback';
import { ItemAction } from '@/shared/components/item-action';
import { SearchField } from '@/shared/components/search-field';
import type { Paginated } from '../admin.api';
import type { AdminListState } from '../use-admin-list';

interface AdminListProps<Item> {
  list: AdminListState<Item>;
  searchLabel: string;
  createLabel: string;
  emptyMessage: string;
  filter?: ReactNode;
  onCreate: () => void;
  /** Draws an item, which needs a key. */
  children: (item: Item) => ReactNode;
}

export function AdminList<Item>({
  list,
  searchLabel,
  createLabel,
  emptyMessage,
  filter,
  onCreate,
  children,
}: AdminListProps<Item>) {
  const { data, error, reload, search, setSearch, setPage, message } = list;

  function renderItems() {
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!data) return <ListLoading />;
    if (data.total === 0) {
      return (
        <p role="status" className="py-4 text-body-md text-on-surface-muted">
          {emptyMessage}
        </p>
      );
    }

    return (
      <>
        <ul className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface">
          {data.items.map((item) => children(item))}
        </ul>
        <Pagination list={data} onChange={setPage} />
      </>
    );
  }

  return (
    <>
      <div>
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <SearchField label={searchLabel} value={search} onChange={setSearch} />
          </div>
          {filter}
          <Button icon="add" size="extraLarge" onClick={onCreate}>
            {createLabel}
          </Button>
        </div>
        <StatusMessage className="mt-6">{message}</StatusMessage>
      </div>
      {renderItems()}
    </>
  );
}

function ListLoading() {
  return (
    <Loading label="Carregando a lista…">
      <div className="divide-y divide-outline-variant rounded-lg border border-outline-variant bg-surface">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="space-y-2 p-4 md:px-6">
            <Placeholder className="h-5 w-1/3" />
            <Placeholder className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

interface AdminItemProps {
  /** What the item is called in the labels of its buttons. */
  name: string;
  children: ReactNode;
  extraAction?: ReactNode;
  onEdit: () => void;
  onDelete: () => void;
}

export function AdminItem({ name, children, extraAction, onEdit, onDelete }: AdminItemProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 p-4 md:px-6">
      <div className="min-w-0 flex-1 basis-64">{children}</div>
      <div className="-mx-2 flex flex-wrap">
        {extraAction}
        <ItemAction icon="edit" label="Editar" target={name} onClick={onEdit} />
        <ItemAction
          icon="delete"
          label="Excluir"
          target={name}
          variant="danger"
          onClick={onDelete}
        />
      </div>
    </li>
  );
}

interface PaginationProps {
  list: Paginated<unknown>;
  onChange: (page: number) => void;
}

function Pagination({ list: { page, pageSize, total }, onChange }: PaginationProps) {
  const lastPage = Math.ceil(total / pageSize);
  if (lastPage === 1) return null;

  function goTo(nextPage: number) {
    if (nextPage < 1 || nextPage > lastPage) return;

    onChange(nextPage);
    window.scrollTo({ top: 0 });
  }

  return (
    <nav aria-label="Páginas da lista" className="flex items-center justify-between gap-4">
      <Button
        variant="neutral"
        size="small"
        aria-disabled={page === 1}
        onClick={() => goTo(page - 1)}
      >
        Anterior
      </Button>
      <p aria-live="polite" className="text-label-md text-on-surface-muted tabular-nums">
        Página {page} de {lastPage}
      </p>
      <Button
        variant="neutral"
        size="small"
        aria-disabled={page === lastPage}
        onClick={() => goTo(page + 1)}
      >
        Próxima
      </Button>
    </nav>
  );
}
