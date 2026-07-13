// Dynamic Expo config. Firebase secrets are injected from environment variables
// (loaded from .env via the "dotenv" require below) into `extra`, which the app
// reads through expo-constants. Copy .env.example to .env and fill in values.

require('dotenv').config();

module.exports = ({ config }) => ({
  ...config,
  name: 'FlatSync',
  slug: 'flatsync',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic', // enables system dark mode
  scheme: 'flatsync',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#4F46E5',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.flatsync.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
      backgroundColor: '#4F46E5',
    },
    package: 'com.flatsync.app',
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: ['expo-notifications', 'expo-font'],
  extra: {
    firebaseApiKey: process.env.FIREBASE_API_KEY,
    firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
    firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    firebaseAppId: process.env.FIREBASE_APP_ID,
    eas: {
      projectId: 'd48c7886-b207-46b4-a079-8d7e3d2393b0',
    },
  },
  owner: 'vandan29',
});
