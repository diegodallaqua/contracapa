import { useState } from 'react';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { useResource } from '@/shared/hooks/use-resource';
import type { ListQuery, Paginated } from './admin.api';

export type AdminListState<Item> = ReturnType<typeof useAdminList<Item>>;

/** Search, page and result of the last action, common to every list of the panel. */
export function useAdminList<Item>(
  name: string,
  load: (query: ListQuery, signal: AbortSignal) => Promise<Paginated<Item>>,
) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const term = useDebouncedValue(search.trim(), 250);
  const { data, error, reload } = useResource(`${name}:${term}:${page}`, (signal) =>
    load({ search: term, page }, signal),
  );

  // Happens when the only item of the last page is deleted.
  const isPastTheEnd = data?.page === page && data.items.length === 0 && page > 1;
  if (isPastTheEnd) setPage(page - 1);

  return {
    data,
    error,
    reload,
    search,
    message,
    setPage,
    setSearch: (nextSearch: string) => {
      setSearch(nextSearch);
      setPage(1);
    },
    /** Shows what has just been done and loads the list again. */
    refresh: (nextMessage: string) => {
      setMessage(nextMessage);
      reload();
    },
  };
}
