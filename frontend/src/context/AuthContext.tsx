'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/types/kukai';
import * as storage from '@/lib/storage';

interface AuthContextType {
  currentUser: User | undefined;
  isLoading: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (username: string, email: string, password: string) => User;
  updateCurrentUser: (updated: User) => void;
  deleteCurrentUser: (password: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.initializeMockData();
    const user = storage.getCurrentUser();
    setCurrentUser(user);
    setIsLoading(false);
  }, []);

  const login = useCallback((email: string, password: string): boolean => {
    const user = storage.getUserByEmail(email);
    if (!user || user.password !== password) return false;
    storage.setCurrentUserId(user.id);
    setCurrentUser(user);
    return true;
  }, []);

  const logout = useCallback(() => {
    storage.setCurrentUserId(null);
    setCurrentUser(undefined);
  }, []);

  const register = useCallback((username: string, email: string, password: string): User => {
    const user: User = {
      id: storage.generateId(),
      username,
      email,
      password,
      createdAt: new Date().toISOString(),
      isDeleted: false,
    };
    storage.createUser(user);
    storage.setCurrentUserId(user.id);
    setCurrentUser(user);
    storage.clearPendingEmail();
    return user;
  }, []);

  const updateCurrentUser = useCallback((updated: User) => {
    storage.updateUser(updated);
    setCurrentUser(updated);
  }, []);

  const deleteCurrentUser = useCallback((password: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.password !== password) return false;
    const deleted: User = { ...currentUser, isDeleted: true };
    storage.updateUser(deleted);
    storage.setCurrentUserId(null);
    setCurrentUser(undefined);
    return true;
  }, [currentUser]);

  return (
    <AuthContext.Provider value={{
      currentUser,
      isLoading,
      login,
      logout,
      register,
      updateCurrentUser,
      deleteCurrentUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
