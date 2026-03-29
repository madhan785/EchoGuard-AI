import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface DetectionRecord {
  id: string;
  timestamp: string;
  mode: 'real-time' | 'upload' | 'verification' | 'forensic' | 'monitoring';
  verdict: 'genuine' | 'suspicious' | 'synthetic';
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  details?: Record<string, number>;
}

interface User {
  username: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => { success: boolean; error?: string };
  register: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  history: DetectionRecord[];
  addRecord: (record: Omit<DetectionRecord, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  alertThreshold: number;
  setAlertThreshold: (v: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const encode = (s: string) => btoa(encodeURIComponent(s));

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const s = localStorage.getItem('echotrace_session');
    return s ? JSON.parse(s) : null;
  });
  const [history, setHistory] = useState<DetectionRecord[]>([]);
  const [alertThreshold, setAlertThresholdState] = useState(70);

  useEffect(() => {
    if (user) {
      const h = localStorage.getItem(`echotrace_history_${user.username}`);
      setHistory(h ? JSON.parse(h) : []);
      const t = localStorage.getItem(`echotrace_threshold_${user.username}`);
      if (t) setAlertThresholdState(Number(t));
    } else {
      setHistory([]);
    }
  }, [user]);

  const saveHistory = useCallback((records: DetectionRecord[], username: string) => {
    localStorage.setItem(`echotrace_history_${username}`, JSON.stringify(records));
  }, []);

  const register = (username: string, password: string) => {
    if (username.length < 4) return { success: false, error: 'Username must be at least 4 characters' };
    if (password.length < 4) return { success: false, error: 'Password must be at least 4 characters' };
    const users = JSON.parse(localStorage.getItem('echotrace_users') || '{}');
    if (users[username]) return { success: false, error: 'Username already exists' };
    users[username] = { password: encode(password), createdAt: new Date().toISOString() };
    localStorage.setItem('echotrace_users', JSON.stringify(users));
    const u = { username, createdAt: users[username].createdAt };
    setUser(u);
    localStorage.setItem('echotrace_session', JSON.stringify(u));
    return { success: true };
  };

  const login = (username: string, password: string) => {
    const users = JSON.parse(localStorage.getItem('echotrace_users') || '{}');
    if (!users[username]) return { success: false, error: 'User not found' };
    if (users[username].password !== encode(password)) return { success: false, error: 'Invalid password' };
    const u = { username, createdAt: users[username].createdAt };
    setUser(u);
    localStorage.setItem('echotrace_session', JSON.stringify(u));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('echotrace_session');
  };

  const addRecord = (record: Omit<DetectionRecord, 'id' | 'timestamp'>) => {
    if (!user) return;
    const newRecord: DetectionRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    const updated = [newRecord, ...history];
    setHistory(updated);
    saveHistory(updated, user.username);
  };

  const clearHistory = () => {
    if (!user) return;
    setHistory([]);
    localStorage.removeItem(`echotrace_history_${user.username}`);
  };

  const setAlertThreshold = (v: number) => {
    setAlertThresholdState(v);
    if (user) localStorage.setItem(`echotrace_threshold_${user.username}`, String(v));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, history, addRecord, clearHistory, alertThreshold, setAlertThreshold }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
