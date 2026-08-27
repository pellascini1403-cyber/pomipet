import Constants from 'expo-constants';
import { initializeApp, FirebaseApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  Auth,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  Firestore,
} from 'firebase/firestore';
import { UserProfile } from '../models/types';

function readEnv(key: string): string | undefined {
  const fromProcess = process.env[key];
  const fromExtra = Constants.expoConfig?.extra?.[key];
  return fromProcess ?? (typeof fromExtra === 'string' ? fromExtra : undefined);
}

const firebaseConfig = {
  apiKey: readEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: readEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: readEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnv('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnv('EXPO_PUBLIC_FIREBASE_APP_ID'),
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };

export async function ensureAnonymousSignIn(): Promise<User | undefined> {
  if (!auth) return undefined;
  if (auth.currentUser) return auth.currentUser;
  const credential = await signInAnonymously(auth);
  return credential.user;
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}

export async function syncProfileToCloud(profile: UserProfile): Promise<void> {
  if (!db || !auth?.currentUser) return;
  await setDoc(doc(db, 'profiles', auth.currentUser.uid), profile, { merge: true });
}

export async function fetchProfileFromCloud(): Promise<UserProfile | undefined> {
  if (!db || !auth?.currentUser) return undefined;
  const snapshot = await getDoc(doc(db, 'profiles', auth.currentUser.uid));
  return snapshot.exists() ? (snapshot.data() as UserProfile) : undefined;
}
