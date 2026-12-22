"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { getCurrentUser, logIn, logOut } from "./auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const revision = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestRevision = revision.current;
    try {
      const currentUser = await getCurrentUser();
      if (requestRevision !== revision.current) return null;
      setUser(currentUser);
      setStatus("authenticated");
      return currentUser;
    } catch (error) {
      if (requestRevision !== revision.current) return null;
      if (error.status === 401) {
        setUser(null);
        setStatus("anonymous");
        return null;
      }
      // A failed network request is not evidence that a session expired.
      setStatus((previous) => previous === "authenticated" ? previous : "error");
      throw error;
    }
  }, []);

  useEffect(() => {
    const restore = () => { refreshUser().catch(() => {}); };
    restore();
    window.addEventListener("online", restore);
    window.addEventListener("pageshow", restore);
    return () => {
      revision.current += 1;
      window.removeEventListener("online", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      status,
      refreshUser,
      async signIn(credentials) {
        revision.current += 1;
        const authenticatedUser = await logIn(credentials);
        setUser(authenticatedUser);
        setStatus("authenticated");
        return authenticatedUser;
      },
      async signOut() {
        await logOut();
        revision.current += 1;
        setUser(null);
        setStatus("anonymous");
      },
      clearSession() {
        revision.current += 1;
        setUser(null);
        setStatus("anonymous");
      },
    }),
    [user, status, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
