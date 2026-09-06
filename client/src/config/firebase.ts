import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCQvXPo7H_72NTXXsnt3WTX2-o6C4_WEl4",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "interview-fd6b8.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "interview-fd6b8",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "interview-fd6b8.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "423613394380",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:423613394380:web:c3c026b4711c6350600169",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Force Google Account Chooser screen when signing in
googleProvider.setCustomParameters({
  prompt: 'select_account',
});
