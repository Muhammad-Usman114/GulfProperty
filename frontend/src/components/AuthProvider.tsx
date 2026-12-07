"use client";

/** Logged-in state for the whole site (Day 6). The JWT from login or
 *  register is kept in localStorage, checked against GET /api/auth/me
 *  when the app loads, and sent with every saved-properties request. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getMe,
  loginUser,
  registerUser,
  type AuthUser,
} from "@/lib/api";

const TOKEN_KEY = "gulfhomes-token";
const USER_KEY = "gulfhomes-user";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  /** True once the stored session has been checked on load. */
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role: string,
  ) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  ready: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

function readStoredSession(): { token: string; user: AuthUser } | null {
  if (typeof window === "undefined") return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  const rawUser = window.localStorage.getItem(USER_KEY);
  if (!token || !rawUser) return null;
  try {
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch {
    return null;
  }
}

function storeSession(token: string, user: AuthUser) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearStoredSession() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // On load, trust the stored token only after the API confirms it.
  useEffect(() => {
    const stored = readStoredSession();
    if (!stored) {
      setReady(true);
      return;
    }
    getMe(stored.token)
      .then((freshUser) => {
        setUser(freshUser);
        setToken(stored.token);
        storeSession(stored.token, freshUser);
      })
      .catch(() => {
        clearStoredSession();
        setUser(null);
        setToken(null);
      })
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginUser(email, password);
    storeSession(data.access_token, data.user);
    setToken(data.access_token);
    setUser(data.user);
  }, []);

  const register = useCallback(
    async (name: string, email: string, password: string, role: string) => {
      const data = await registerUser(name, email, password, role);
      storeSession(data.access_token, data.user);
      setToken(data.access_token);
      setUser(data.user);
    },
    [],
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, ready, login, register, logout }),
    [user, token, ready, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
