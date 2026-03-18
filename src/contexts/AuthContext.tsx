import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, getCurrentUser, setCurrentUser, getUsers, setUsers, generateId } from '@/lib/dataEngine';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (email: string, name: string, password: string, role: 'buyer' | 'seller', location: string) => { success: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getCurrentUser);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.key === 'reloop_currentUser') {
        setUser(getCurrentUser());
      }
    };
    window.addEventListener('reloop-data-change', handler);
    return () => window.removeEventListener('reloop-data-change', handler);
  }, []);

  const login = (email: string, password: string) => {
    const users = getUsers();
    const stored = users.find(u => u.email === email.toLowerCase());
    if (!stored) return { success: false, error: 'User not found' };
    // Check password from separate store
    const passwords: Record<string, string> = JSON.parse(localStorage.getItem('reloop_passwords') || '{}');
    if (passwords[email.toLowerCase()] !== password) return { success: false, error: 'Invalid password' };
    setCurrentUser(stored);
    setUser(stored);
    return { success: true };
  };

  const signup = (email: string, name: string, password: string, role: 'buyer' | 'seller', location: string) => {
    const users = getUsers();
    const lowerEmail = email.toLowerCase();
    if (users.find(u => u.email === lowerEmail)) return { success: false, error: 'Email already registered' };
    
    // Auto-assign coordinates natively from cityCoords
    // Dynamic import to avoid circular dependencies if we move cityCoords
    import('@/lib/dataEngine').then(m => {
      const coords = m.cityCoords[location] || { lat: 0, lng: 0 };
      const newUser: User = { 
        email: lowerEmail, name, role, location, 
        lat: coords.lat, lng: coords.lng,
        activity: { viewedCategories: [], interestedCategories: [] },
        createdAt: new Date().toISOString() 
      };
      
      setUsers([...users, newUser]);
      const passwords: Record<string, string> = JSON.parse(localStorage.getItem('reloop_passwords') || '{}');
      passwords[lowerEmail] = password;
      localStorage.setItem('reloop_passwords', JSON.stringify(passwords));
      setCurrentUser(newUser);
      setUser(newUser);
    });
    
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
