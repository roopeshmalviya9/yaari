import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from '@firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from '@firebase/firestore';
import { User, AuthCredentials } from '../../types/auth';
import { getFirebaseAuth, getFirebaseFirestore, isFirebaseReady, initializeFirebase } from '../firebase/FirebaseService';
import { AppError, ErrorCodes } from '../../errors/AppError';

type AuthListener = (user: User | null) => void;

function mapFirebaseUser(fu: FirebaseUser): User {
  return {
    id: fu.uid,
    username: fu.email?.split('@')[0] ?? 'user',
    displayName: fu.displayName ?? fu.email?.split('@')[0] ?? 'User',
    email: fu.email ?? undefined,
    photoUrl: fu.photoURL ?? undefined,
  };
}

export class AuthService {
  private static listenerUnsubscribe: (() => void) | null = null;

  static initialize(): boolean {
    return initializeFirebase();
  }

  static isAvailable(): boolean {
    return isFirebaseReady();
  }

  static onAuthStateChanged(callback: AuthListener): () => void {
    if (!AuthService.isAvailable()) {
      callback(null);
      return () => {};
    }

    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        callback(mapFirebaseUser(firebaseUser));
      } else {
        callback(null);
      }
    });
    return unsubscribe;
  }

  static async login(credentials: AuthCredentials): Promise<User> {
    if (!AuthService.isAvailable()) {
      return AuthService.mockLogin(credentials);
    }

    try {
      const auth = getFirebaseAuth();
      const result = await signInWithEmailAndPassword(
        auth,
        credentials.username,
        credentials.password,
      );
      const user = mapFirebaseUser(result.user);
      return user;
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        throw new AppError({
          code: ErrorCodes.UNAUTHORIZED,
          message: 'Invalid email or password',
          status: 401,
        });
      }
      if (code === 'auth/too-many-requests') {
        throw new AppError({
          code: ErrorCodes.UNAUTHORIZED,
          message: 'Too many attempts. Please try again later.',
          status: 429,
        });
      }
      throw new AppError({
        code: ErrorCodes.UNKNOWN,
        message: 'Login failed. Please check your connection.',
        isRetryable: true,
      });
    }
  }

  static async register(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<User> {
    if (!AuthService.isAvailable()) {
      throw new AppError({
        code: ErrorCodes.INTERNAL_ERROR,
        message: 'Firebase is not configured. Registration is unavailable.',
      });
    }

    try {
      const auth = getFirebaseAuth();
      const result = await createUserWithEmailAndPassword(
        auth,
        params.email,
        params.password,
      );

      await updateProfile(result.user, {
        displayName: params.displayName,
      });

      const firestore = getFirebaseFirestore();
      await setDoc(doc(firestore, 'users', result.user.uid), {
        displayName: params.displayName,
        email: params.email,
        createdAt: serverTimestamp(),
      });

      return mapFirebaseUser(result.user);
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/email-already-in-use') {
        throw new AppError({
          code: ErrorCodes.UNAUTHORIZED,
          message: 'An account with this email already exists.',
          status: 409,
        });
      }
      if (code === 'auth/weak-password') {
        throw new AppError({
          code: ErrorCodes.VALIDATION_ERROR,
          message: 'Password should be at least 6 characters.',
          status: 400,
        });
      }
      throw new AppError({
        code: ErrorCodes.UNKNOWN,
        message: 'Registration failed. Please try again.',
      });
    }
  }

  static async logout(): Promise<void> {
    if (!AuthService.isAvailable()) {
      return;
    }
    await signOut(getFirebaseAuth());
  }

  static async getUserProfile(userId: string): Promise<Partial<User> | null> {
    if (!AuthService.isAvailable()) return null;
    try {
      const firestore = getFirebaseFirestore();
      const snap = await getDoc(doc(firestore, 'users', userId));
      if (!snap.exists()) return null;
      const data = snap.data();
      return {
        displayName: data.displayName as string,
        photoUrl: data.photoUrl as string | undefined,
      };
    } catch {
      return null;
    }
  }

  static async restoreSession(): Promise<User | null> {
    if (!AuthService.isAvailable()) return null;
    try {
      const auth = getFirebaseAuth();
      const fu = auth.currentUser;
      if (fu) return mapFirebaseUser(fu);
      return null;
    } catch {
      return null;
    }
  }

  static async getCurrentUserId(): Promise<string | null> {
    const user = await AuthService.restoreSession();
    return user?.id ?? null;
  }

  static async updateUserProfile(userId: string, updates: { displayName?: string; photoUrl?: string }): Promise<void> {
    if (!AuthService.isAvailable()) return;
    try {
      const firestore = getFirebaseFirestore();
      await setDoc(
        doc(firestore, 'users', userId),
        { ...updates, updatedAt: serverTimestamp() },
        { merge: true },
      );
    } catch {

    }
  }

  private static async mockLogin(credentials: AuthCredentials): Promise<User> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (credentials.username === 'yaari' && credentials.password === 'yaari123') {
      return {
        id: 'local-user',
        username: 'yaari',
        displayName: 'Yaari User',
      };
    }
    throw new AppError({
      code: ErrorCodes.UNAUTHORIZED,
      message: 'Invalid username or password',
      status: 401,
    });
  }

  static isDevMode(): boolean {
    return __DEV__ && !AuthService.isAvailable();
  }
}
