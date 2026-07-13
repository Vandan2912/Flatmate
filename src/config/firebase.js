// Firebase initialization. Config values come from app.config.js -> extra,
// which reads from your .env (see .env.example). Firebase Auth is initialized
// with AsyncStorage persistence so users stay logged in across app restarts.

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};

const firebaseConfig = {
  apiKey: extra.firebaseApiKey,
  authDomain: extra.firebaseAuthDomain,
  projectId: extra.firebaseProjectId,
  storageBucket: extra.firebaseStorageBucket,
  messagingSenderId: extra.firebaseMessagingSenderId,
  appId: extra.firebaseAppId,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

let app, auth, firestore;

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);

  // initializeAuth can only run once; fall back to getAuth on fast refresh.
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    auth = getAuth(app);
  }

  // Enable offline persistence so the app works without a connection and syncs on
  // reconnect. Wrapped in try/catch for fast-refresh (initializeFirestore throws
  // if called twice).
  try {
    firestore = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch (e) {
    // already initialized (fast refresh) — fall back to the default instance
    const { getFirestore } = require('firebase/firestore');
    firestore = getFirestore(app);
  }
}

export const firebaseApp = app;
export const firebaseAuth = auth;
export const db = firestore;
