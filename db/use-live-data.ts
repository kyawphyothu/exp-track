import { addDatabaseChangeListener } from "expo-sqlite";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export type TableName =
  | "currencies"
  | "accounts"
  | "categories"
  | "transactions"
  | "budgets"
  | "recurring_rules"
  | "settings";

export type LiveData<T> = {
  data: T | undefined;
  error: Error | undefined;
  isLoading: boolean;
  reload: () => void;
};

/**
 * Runs `fetcher` and re-runs it when any of `tables` change. Drizzle's useLiveQuery
 * only watches a query's main table, which misses joins and aggregates.
 */
export function useLiveData<T>(fetcher: () => Promise<T>, tables: TableName[], deps: unknown[] = []): LiveData<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [isLoading, setIsLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  // Layout effects run before the effect below, so a re-run always uses the latest fetcher.
  useLayoutEffect(() => {
    fetcherRef.current = fetcher;
  });
  const requestId = useRef(0);

  const run = useCallback(() => {
    const id = ++requestId.current;
    fetcherRef
      .current()
      .then((result) => {
        if (id !== requestId.current) return;
        setData(result);
        setError(undefined);
      })
      .catch((e: unknown) => {
        if (id !== requestId.current) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (id === requestId.current) setIsLoading(false);
      });
  }, []);

  const tableKey = tables.join(",");

  // Back to loading when the inputs change, set during render rather than in the effect.
  const inputs = [tableKey, ...deps];
  const [lastInputs, setLastInputs] = useState(inputs);
  if (inputs.length !== lastInputs.length || inputs.some((value, i) => !Object.is(value, lastInputs[i]))) {
    setLastInputs(inputs);
    setIsLoading(true);
  }

  useEffect(() => {
    run();
    const watched = new Set(tableKey.split(","));
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Bulk writes (recurring catch-up, restore) fire one event per row; coalesce them.
    const subscription = addDatabaseChangeListener(({ tableName }) => {
      if (!watched.has(tableName)) return;
      clearTimeout(timer);
      timer = setTimeout(run, 40);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, tableKey, ...deps]);

  return { data, error, isLoading: isLoading && data === undefined, reload: run };
}
