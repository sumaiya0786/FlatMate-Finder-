
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { auth } from '../api/endpoints.js';
import { session } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.get()?.user ?? null);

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
