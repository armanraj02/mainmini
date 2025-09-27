import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';

let app: FirebaseApp | null = null;

function ensureApp(): FirebaseApp | null {
  if (getApps().length) {
    app = getApps()[0];
    return app;
  }

  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  } as const;

  const hasAllKeys = Object.values(config).every(Boolean);
  if (!hasAllKeys) {
    return null;
  }

  app = initializeApp(config as any);
  return app;
}

export function getFirebaseAuth(): { auth: Auth; provider: GoogleAuthProvider } | null {
  const instance = ensureApp();
  if (!instance) return null;
  const auth = getAuth(instance);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return { auth, provider };
}


