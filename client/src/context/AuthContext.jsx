import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, setToken, setUnauthorizedHandler } from "../api.js";

/*
 * AuthContext shares the logged-in user with the header, the forms and the
 * protected controls:  const { user, login, signup, logout } = useAuth();
 *
 * The token (and the user it belongs to) is kept in localStorage so a refresh
 * does not log the person out. The risk of that choice, XSS stealing the token,
 * is explained in the README.
 */

const STORAGE_KEY = "studyflow-session";
const AuthContext = createContext(null);

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return session?.token && session?.user ? session : null;
  } catch {
    return null; // blocked or corrupt storage must not break the app
  }
}

function saveSession(session) {
  try {
    if (session) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable: the session still works until the page closes.
  }
}

export function AuthProvider({ children }) {
  // The lazy initial value runs once; it also gives api.js the saved token
  // before any child component sends its first request.
  const [session, setSession] = useState(() => {
    const saved = readSession();
    setToken(saved?.token ?? null);
    return saved;
  });

  const start = useCallback((newSession) => {
    setToken(newSession?.token ?? null);
    saveSession(newSession);
    setSession(newSession);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const { token, user } = await apiRequest("POST", "/auth/login", { email, password });
      start({ token, user });
    },
    [start]
  );

  const signup = useCallback(
    async (name, email, password) => {
      const { token, user } = await apiRequest("POST", "/auth/signup", { name, email, password });
      start({ token, user });
    },
    [start]
  );

  const logout = useCallback(() => start(null), [start]);

  // After the profile is saved in Settings: keep the stored copy up to date.
  const updateUser = useCallback(
    (user) => setSession((previous) => {
      if (!previous) {
        return previous;
      }
      const next = { ...previous, user };
      saveSession(next);
      return next;
    }),
    []
  );

  // An expired or invalid token answered 401: go back to the logged-out state.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({ user: session?.user ?? null, login, signup, logout, updateUser }),
    [session, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}
