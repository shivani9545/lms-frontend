import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMe, loginUser } from "../api/authApi";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("token"))
  );

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      return null;
    }
    const res = await getMe();
    setUser(res.data.data);
    return res.data.data;
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    getMe()
      .then((res) => {
        if (active) setUser(res.data.data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await loginUser(credentials);
    const token = res.data?.token;
    if (token) {
      localStorage.setItem("token", token);
    }
    const meRes = await getMe();
    setUser(meRes.data.data);
    return meRes.data.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser }),
    [user, loading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
