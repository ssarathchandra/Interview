import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import ApiClient from '../services/api';

interface UserProfile {
  id?: string;
  firebaseUid?: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
  scores?: {
    overallScore: number;
    technicalScore: number;
    communicationScore: number;
    problemSolvingScore: number;
    interviewsCompleted: number;
  };
}

interface AuthContextType {
  user: User | null;
  dbUser: UserProfile | null;
  loading: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signupWithEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  syncWithBackend: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = () => setAuthError(null);

  const syncWithBackend = async () => {
    try {
      const response = await ApiClient.post('/users/sync');
      if (response && response.data) {
        setDbUser(response.data);
      } else if (response && response.user) {
        setDbUser(response.user);
      }
    } catch (error) {
      console.error('Backend sync error:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncWithBackend();
      } else {
        setDbUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setUser(result.user);
      await syncWithBackend();
    } catch (error: any) {
      console.error('Google Real Authentication Error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign in cancelled: The Google popup window was closed before completing auth.');
      } else if (error.code === 'auth/unauthorized-domain') {
        setAuthError('Firebase Configuration Error: This domain (localhost) is not authorized in your Firebase Console.');
      } else {
        setAuthError(error.message || 'Real Google authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      setUser(result.user);
      await syncWithBackend();
    } catch (error: any) {
      console.error('Email Real Authentication Error:', error);
      setAuthError(error.message || 'Authentication failed. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const signupWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      setUser(result.user);
      await syncWithBackend();
    } catch (error: any) {
      console.error('Signup Real Authentication Error:', error);
      setAuthError(error.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setDbUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        dbUser,
        loading,
        authError,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        logout,
        syncWithBackend,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
