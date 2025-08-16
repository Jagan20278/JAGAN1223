import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("ab_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user) localStorage.setItem("ab_user", JSON.stringify(user));
    else localStorage.removeItem("ab_user");
  }, [user]);

  const login = async (payload) => {
    // TODO: replace with real API call
    setUser({ id: crypto.randomUUID(), username: payload.username, avatar: "", wins: 0, losses: 0 });
  };

  const signup = async (payload) => {
    // TODO: replace with real API call
    setUser({ id: crypto.randomUUID(), username: payload.username, avatar: "", wins: 0, losses: 0 });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
