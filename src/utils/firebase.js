// src/utils/firebase.js

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const {
  FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID,
} = Constants.expoConfig?.extra || {};

const firebaseConfig = {
  apiKey: FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID || 'YOUR_SENDER_ID',
  appId: FIREBASE_APP_ID || 'YOUR_APP_ID',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth — use AsyncStorage persistence on native, default on web
export const auth = Platform.OS === 'web'
  ? getAuth(app)
  : initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });

export const db = getFirestore(app);

// Google Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Sign in with Google
// Web → popup | Native → expo-auth-session handled in AuthContext
export const signInWithGoogle = async () => {
  if (Platform.OS === 'web') {
    return signInWithPopup(auth, googleProvider);
  }
  // Native sign-in is handled via expo-auth-session in AuthContext
  return null;
};

// Stub for getRedirectResult — not used on native anymore
export const getRedirectResult = () => Promise.resolve(null);

export { signOut, onAuthStateChanged, googleProvider };

// ─── Firestore User Management ───────────────────────────────────────────────

export const upsertUserInDB = async (firebaseUser) => {
  const { uid, email, displayName, photoURL } = firebaseUser;
  const ADMIN_EMAIL = Constants.expoConfig?.extra?.ADMIN_EMAIL || '';
  const role = email === ADMIN_EMAIL ? 'admin' : 'user';

  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid,
      email,
      displayName,
      photoURL,
      role,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    await setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true });
  }

  const updated = await getDoc(userRef);
  return updated.data();
};

export const getUserFromDB = async (uid) => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
};