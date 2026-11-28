import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Rehydrate from localStorage on first load
    const token = localStorage.getItem('token');
    const name  = localStorage.getItem('name');
    const username = localStorage.getItem('username');
    const role  = localStorage.getItem('role');
    const id    = localStorage.getItem('id');
    const email = localStorage.getItem('email');
    return token ? { name, username, role, token, id: id ? parseInt(id, 10) : null, email } : null;
  });

  /** Save credentials to localStorage and update state */
  const login = (data) => {
    // data: { name, username, role, token, id, email }
    localStorage.setItem('token', data.token);
    localStorage.setItem('name',  data.name);
    if (data.username) localStorage.setItem('username', data.username);
    localStorage.setItem('role',  data.role);
    if (data.id) localStorage.setItem('id', data.id.toString());
    if (data.email) localStorage.setItem('email', data.email);
    setUser(data);
  };

  /** Clear everything and reset state */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    localStorage.removeItem('id');
    localStorage.removeItem('email');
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
