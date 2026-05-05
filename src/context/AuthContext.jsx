import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Rehydrate from localStorage on first load
    const token = localStorage.getItem('token');
    const name  = localStorage.getItem('name');
    const role  = localStorage.getItem('role');
    return token ? { name, role, token } : null;
  });

  /** Save credentials to localStorage and update state */
  const login = (data) => {
    // data: { name, role, token }
    localStorage.setItem('token', data.token);
    localStorage.setItem('name',  data.name);
    localStorage.setItem('role',  data.role);
    setUser(data);
  };

  /** Clear everything and reset state */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    localStorage.removeItem('role');
    setUser(null);
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Convenience hook */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export default AuthContext;
