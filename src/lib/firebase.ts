import AsyncStorage from "@react-native-async-storage/async-storage";
import { type FirebaseApp, getApps, initializeApp } from "firebase/app";
// Imported from the @firebase/auth scoped package (not the "firebase/auth"
// wrapper) because only this package's own package.json declares a
// "react-native" export condition — the wrapper's "./auth" export has no
// react-native condition, so Metro would silently resolve the web build
// and getReactNativePersistence would not exist there.
import { type Auth, initializeAuth } from "@firebase/auth";
// getReactNativePersistence is real at runtime (Metro resolves the
// package's react-native build via the condition above), but TypeScript's
// own exports resolution picks the shared auth-public.d.ts, which doesn't
// declare this RN-only helper — hence the manual suppression.
// @ts-expect-error -- RN-only export missing from the shared type surface
import { getReactNativePersistence } from "@firebase/auth";
import { type Firestore, initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// True once real keys are filled into .env — lets the rest of the app show a
// friendly "설정 필요" state instead of crashing when Firebase isn't configured yet.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  // React Native's networking layer doesn't support the gRPC streams
  // Firestore's default transport wants, so auto-detect and fall back to
  // long-polling — without this, reads/writes can hang silently on device.
  db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
}

export { app, auth, db };
