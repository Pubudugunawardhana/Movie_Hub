import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../lib/api';

/**
 * Small data-fetching hook.
 * `loading` is derived (true until a response for the current path arrives),
 * so no state is set synchronously inside the effect.
 */
export default function useApi(path, { enabled = true } = {}) {
  const [state, setState] = useState({ key: null, data: undefined, error: null });
  const [version, setVersion] = useState(0);
  const key = enabled && path ? path : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;
    api
      .get(key)
      .then((res) => !cancelled && setState({ key, data: res.data, error: null }))
      .catch((err) => !cancelled && setState({ key, data: undefined, error: getErrorMessage(err) }));
    return () => {
      cancelled = true;
    };
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  const isCurrent = state.key === key;
  return {
    data: isCurrent ? state.data : undefined,
    error: isCurrent ? state.error : null,
    loading: Boolean(key) && !isCurrent,
    reload,
    setData,
  };
}
