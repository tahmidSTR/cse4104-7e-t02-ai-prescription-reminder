import { createContext, useContext, useState } from 'react';
import * as api from '../services/api.js';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(api.storage.get('user')); } catch { return null; }
  });

  const finish = ({ user: u, token }) => {
    api.storage.set('token', token); api.storage.set('user', JSON.stringify(u)); setUser(u);
  };
  const login = async (creds) => finish(await api.login(creds));
  const register = async (data) => finish(await api.register(data));
  const logout = () => { api.storage.del('token'); api.storage.del('user'); setUser(null); }; // FR-06

  return <AuthCtx.Provider value={{ user, login, register, logout }}>{children}</AuthCtx.Provider>;
}
