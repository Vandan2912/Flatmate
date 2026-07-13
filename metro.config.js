// Custom Metro config.
// Firebase JS SDK v12 ships its React Native build behind the "react-native"
// package-exports condition. Enabling package exports lets Metro resolve
// firebase/auth to its RN build (which provides getReactNativePersistence and
// AsyncStorage-backed auth persistence).
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.unstable_enablePackageExports = true;

module.exports = config;
