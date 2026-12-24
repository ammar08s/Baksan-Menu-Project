import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { api, setCsrfToken } from "../../lib/api";
import type { AuthUser, AuthSessionResponse } from "./auth.types";

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  markPasswordChanged: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function restoreSession() {
      try{
        const res = await api.get<AuthSessionResponse>("/auth/me", {
          signal: controller.signal
        });
        setCsrfToken(res.data.csrfToken)
        setUser(res.data.user)
      } catch (err) {
        if (axios.isCancel(err)){
          return;
        }
        setCsrfToken(null)
        setUser(null)
      } finally {
        if (!controller.signal.aborted){
          setIsLoading(false)
        }
      }
    }

    restoreSession()

    return () => controller.abort()
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<AuthSessionResponse>("/auth/login", {
      email,
      password,
    });
    setCsrfToken(res.data.csrfToken)
    setUser(res.data.user)
    return res.data.user
  }, []);

  const logout = useCallback( async () => {
    try {
      await api.post("/auth/logout")
    } finally {
      setCsrfToken(null)
      setUser(null)
    }
  }, []);

  const markPasswordChanged = useCallback(() => {
    setUser((prev) => (prev ? {...prev, mustChangePassword: false} : null))
  }, []);

  return (
    <AuthContext.Provider
      value={{user, isLoading, login, logout, markPasswordChanged}}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider")
  }
  return ctx
}
