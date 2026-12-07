
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { auth } from '../api/endpoints.js';
import { session } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.get()?.user ?? null);
  const oauthStarted = useRef(false);

  useEffect(() => {
    const onSignedOut = () => setUser(null);
    window.addEventListener('flatmate:signed-out', onSignedOut);
    return () => window.removeEventListener('flatmate:signed-out', onSignedOut);
  }, []);

  const establish = useCallback((data) => {
    session.set(data);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(
    (credentials) => auth.login(credentials).then(establish),
    [establish]
  );

  const register = useCallback(
    (credentials) => auth.register(credentials).then(establish),
    [establish]
  );

  useEffect(() => {
    if (window.location.pathname !== '/oauth/callback') return;
    if (oauthStarted.current) return;

    oauthStarted.current = true;

    const params = new URLSearchParams(window.location.search);
    const ticket = params.get('ticket');
    const error = params.get('error');

    if (error || !ticket) {
      window.location.replace('/login?google_error=1');
      return;
    }

    auth.googleExchange(ticket)
      .then((data) => {
        const loggedInUser = establish(data);
        window.location.replace(
          loggedInUser.role === 'ADMIN' ? '/admin' : '/dashboard'
        );
      })
      .catch(() => {
        window.location.replace('/login?google_error=1');
      });
  }, [establish]);

  const logout = useCallback(async () => {
    try {
      await auth.logout();
    } catch {
      /* local session is cleared either way */
    }

    session.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, login, register, logout }),
    [user, login, register, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
