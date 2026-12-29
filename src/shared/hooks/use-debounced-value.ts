import { useEffect, useState } from 'react';

/** Follows a value that changes quickly, such as a search, only after it rests for a while. */
export function useDebouncedValue<Value>(value: Value, delayInMs: number): Value {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayInMs);
    return () => clearTimeout(timer);
  }, [value, delayInMs]);

  return debounced;
}
