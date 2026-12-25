import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setSessionEndHandler, setToken } from './api';
import i18n from './i18n';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logOut = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const startSession = useCallback(({ user: account, accessToken }) => {
    setToken(accessToken);
    setUser(account);
    if (account.language !== 'en') i18n.changeLanguage(account.language);
  }, []);

  useEffect(() => {
    setSessionEndHandler(logOut);
    if (!getToken()) return;
    // A failed connection keeps the token, so a reload signs back in.
    api.get('/auth/me').then((data) => setUser(data.user), () => {}).finally(() => setLoading(false));
  }, [logOut]);

  const value = useMemo(() => ({ user, loading, setUser, startSession, logOut }), [user, loading, startSession, logOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
