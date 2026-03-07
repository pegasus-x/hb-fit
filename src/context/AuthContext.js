// src/context/AuthContext.js
// Central authentication state for the entire app.

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import Constants from 'expo-constants';
import {
  auth,
  signOut,
  onAuthStateChanged,
  upsertUserInDB,
  getUserFromDB,
} from '../utils/firebase';
import { validateEmailDomain } from '../utils/domainValidator';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState(null);

  const GOOGLE_CLIENT_ID_WEB = Constants.expoConfig?.extra?.GOOGLE_CLIENT_ID_WEB;

  // ─── Handle sign-in result ────────────────────────────────────────────────
  const handleSignInResult = useCallback(async (firebaseUser) => {
    if (!firebaseUser) return;

    const { valid, error: domainError } = validateEmailDomain(firebaseUser.email);

    if (!valid) {
      await auth.signOut();
      setError(domainError);
      setUser(null);
      setDbUser(null);
      return;
    }

    try {
      const record = await upsertUserInDB(firebaseUser);
      setUser(firebaseUser);
      setDbUser(record);
      setError(null);
    } catch (dbErr) {
      console.warn('Firestore upsert failed:', dbErr);
      setUser(firebaseUser);
      setDbUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: 'user' });
      setError(null);
    }
  }, []);

  // ─── Native Google Sign-In via WebBrowser ────────────────────────────────
  const nativeGoogleSignIn = useCallback(async () => {
    try {
      const redirectUri = 'https://auth.expo.io/@anonymous/hbplus';
      const authUrl =
        `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${GOOGLE_CLIENT_ID_WEB}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&response_type=token` +
        `&scope=${encodeURIComponent('profile email')}` +
        `&prompt=select_account`;

      console.log('Opening auth URL...');
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
      console.log('WebBrowser result:', JSON.stringify(result));

      if (result.type === 'success' && result.url) {
        // Parse access_token from URL fragment
        const params = new URLSearchParams(result.url.split('#')[1]);
        const accessToken = params.get('access_token');
        console.log('Access token:', accessToken ? 'found' : 'not found');

        if (accessToken) {
          const credential = GoogleAuthProvider.credential(null, accessToken);
          const userCredential = await signInWithCredential(auth, credential);
          await handleSignInResult(userCredential.user);
        } else {
          setError('Sign-in failed. No token received.');
        }
      } else if (result.type === 'cancel' || result.type === 'dismiss') {
        // User cancelled — do nothing
        console.log('User cancelled sign-in');
      } else {
        setError('Sign-in failed. Please try again.');
      }
    } catch (err) {
      console.log('Native sign-in error:', err);
      setError('Sign-in failed. Please try again.');
    }
  }, [GOOGLE_CLIENT_ID_WEB, handleSignInResult]);

  // ─── Listen for auth state changes ───────────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const { valid } = validateEmailDomain(firebaseUser.email);
        if (valid) {
          try {
            const record = await getUserFromDB(firebaseUser.uid);
            setUser(firebaseUser);
            setDbUser(record || { uid: firebaseUser.uid, email: firebaseUser.email, role: 'user' });
          } catch {
            setUser(firebaseUser);
            setDbUser({ uid: firebaseUser.uid, email: firebaseUser.email, role: 'user' });
          }
        } else {
          await auth.signOut();
          setUser(null);
          setDbUser(null);
        }
      } else {
        setUser(null);
        setDbUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [handleSignInResult]);

  // ─── Sign In ──────────────────────────────────────────────────────────────
  const login = useCallback(async () => {
    setAuthLoading(true);
    setError(null);
    try {
      if (Platform.OS === 'web') {
        const { signInWithGoogle } = await import('../utils/firebase');
        const result = await signInWithGoogle();
        if (result?.user) await handleSignInResult(result.user);
      } else {
        await nativeGoogleSignIn();
      }
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError('Sign-in failed. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, [nativeGoogleSignIn, handleSignInResult]);

  // ─── Sign Out ─────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setDbUser(null);
      setError(null);
    } catch (err) {
      console.error('Sign-out error:', err);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = {
    user,
    dbUser,
    loading,
    authLoading,
    error,
    login,
    logout,
    clearError,
    isAuthenticated: !!user,
    isAdmin: dbUser?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
};