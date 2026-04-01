import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { DB } from '../services/db';

interface AuthContextType {
  user: User | null;
  setUserSession: (user: User) => void;
  updateProfile: (updates: Partial<User>) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUserSession: () => {},
  updateProfile: () => {},
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      await DB.init();
      // Persistent login logic: Load user permanently from storage
      const storedUser = localStorage.getItem('canteen_current_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };
    init();
  }, []);

  const setUserSession = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('canteen_current_user', JSON.stringify(newUser));
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('canteen_current_user', JSON.stringify(updatedUser));
      DB.updateUser(user.id, updates);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('canteen_current_user');
  };

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, setUserSession, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
