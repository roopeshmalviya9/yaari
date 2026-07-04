type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
};

function getEnv(key: string): string {
  try {
    const val = (process as any)?.env?.[key];
    if (typeof val === 'string' && val.length > 0) return val.trim();
  } catch {
    // process.env not available
  }
  return '';
}

const firebaseConfig: FirebaseConfig = {
  apiKey: getEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: getEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: getEnv('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnv('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnv('EXPO_PUBLIC_FIREBASE_APP_ID'),
};

export function isFirebaseConfigured(): boolean {
  return firebaseConfig.apiKey.length > 0 && firebaseConfig.projectId.length > 0;
}

export function getFirebaseConfig(): FirebaseConfig {
  if (!isFirebaseConfigured()) {
    console.info(
      '[Yaari] Firebase not configured — running in mock mode. ' +
      'Set EXPO_PUBLIC_FIREBASE_* environment variables in .env',
    );
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }
  return { ...firebaseConfig };
}
