const TOKEN_KEY = 'intellitrip_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY));

/** Called when the server says the session is over, so the interface can sign out. */
let onSessionEnd = () => {};
export const setSessionEndHandler = (handler) => {
  onSessionEnd = handler;
};

export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    /** Messages by field name, for showing next to the inputs. */
    this.fields = Object.fromEntries(details.map((d) => [d.path, d.message]));
  }
}

async function request(method, path, body, { timeout = 30000 } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal: AbortSignal.timeout(timeout),
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
  } catch (err) {
    throw new ApiError(0, err.name === 'TimeoutError' ? 'This is taking too long. Try again.' : 'No connection. Check your internet and try again.');
  }
  if (res.ok) return res;

  const payload = await res.json().catch(() => ({}));
  if (res.status === 401 && token) onSessionEnd();
  throw new ApiError(res.status, payload.message || 'Something went wrong. Try again in a minute.', payload.details);
}

const json = (method) => async (path, body, options) => (await (await request(method, path, body, options)).json()).data;

const toQuery = (params = {}) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

export const api = {
  get: (path, params) => json('GET')(path + toQuery(params)),
  post: json('POST'),
  put: json('PUT'),
  patch: json('PATCH'),
  delete: json('DELETE'),
  async download(path, filename) {
    const blob = await (await request('GET', path, undefined, { timeout: 60000 })).blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  },
};
