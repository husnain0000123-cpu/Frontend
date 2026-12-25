import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';

/** Loads a URL and cancels outdated requests. Pass null to wait. Earlier data stays visible while new data loads. */
export default function useFetch(url, params) {
  const [version, setVersion] = useState(0);
  const key = url && JSON.stringify([url, params, version]);
  const [state, setState] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    const [path, query] = JSON.parse(key);
    api.get(path, { params: query ?? undefined, signal: controller.signal })
      .then(({ data }) => setState({ key, data, error: null }))
      .catch((error) => { if (!axios.isCancel(error)) setState((s) => ({ key, data: s.data, error })); });
    return () => controller.abort();
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((update) => setState((s) => ({ ...s, data: typeof update === 'function' ? update(s.data) : update })), []);
  return { data: state.data, error: state.key === key ? state.error : null, loading: Boolean(key) && state.key !== key, reload, setData };
}
