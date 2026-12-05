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
  initializing: boolean;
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

function formatFirebaseAuthError(error: any, mode: 'signin' | 'signup' | 'google'): string {
  const code = error?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not enabled in Firebase Console. Enable it under Authentication → Sign-in method, or use Continue with Google.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. If you are new here, switch to the Sign Up tab to create an account.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Switch to Sign In instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Sign in cancelled: The Google popup window was closed before completing auth.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Firebase Configuration Error: This domain (localhost) is not authorized in your Firebase Console.';
  }
  if (mode === 'signup') {
    return error?.message || 'Sign up failed. Please check your details and try again.';
  }
  return error?.message || 'Authentication failed. Please check your credentials.';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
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
      setInitializing(false);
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
      setAuthError(formatFirebaseAuthError(error, 'google'));
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
      setUser(result.user);
      await syncWithBackend();
    } catch (error: any) {
      console.error('Email Real Authentication Error:', error);
      setAuthError(formatFirebaseAuthError(error, 'signin'));
    } finally {
      setLoading(false);
    }
  };

  const signupWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      setUser(result.user);
      await syncWithBackend();
    } catch (error: any) {
      console.error('Signup Real Authentication Error:', error);
      setAuthError(formatFirebaseAuthError(error, 'signup'));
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
        initializing,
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
