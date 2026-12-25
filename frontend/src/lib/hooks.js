import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';

/** Loads data for a page. `path` can be null while something it needs is missing. */
export function useFetch(path, params) {
  const key = path && JSON.stringify([path, params]);
  const [state, setState] = useState({ key: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return undefined;
    let current = true;
    const [url, query] = JSON.parse(key);
    api.get(url, query ?? undefined).then(
      (data) => current && setState({ key, data, error: null }),
      (error) => current && setState({ key, data: null, error })
    );
    return () => {
      current = false;
    };
  }, [key, attempt]);

  const fresh = state.key === key;
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    loading: Boolean(key) && !fresh,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

/** Runs a form submission or button action, tracking progress and the error to show. */
export function useAction(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const latest = useRef(action);
  latest.current = action;

  const run = useCallback(async (...args) => {
    setBusy(true);
    setError(null);
    try {
      return await latest.current(...args);
    } catch (err) {
      setError(err);
      return undefined;
    } finally {
      setBusy(false);
    }
  }, []);
  return { run, busy, error, fields: error?.fields || {} };
}

/** Form values plus an onChange that works with any input that has a name. */
export function useValues(initial) {
  const [values, setValues] = useState(initial);
  const set = (patch) => setValues((v) => ({ ...v, ...patch }));
  const bind = (name) => ({ name, value: values[name], onChange: (e) => set({ [name]: e.target.value }) });
  return { values, set, bind };
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | IntelliTrip` : 'IntelliTrip - Plan Less. Travel More.';
  }, [title]);
}

let featuresRequest;
/** Which optional services this site has switched on. Null while loading. */
export function useFeatures() {
  const [features, setFeatures] = useState(null);
  useEffect(() => {
    featuresRequest ??= api.get('/features').catch(() => {
      featuresRequest = undefined;
      return null;
    });
    featuresRequest.then(setFeatures);
  }, []);
  return features;
}
