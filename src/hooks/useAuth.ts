import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { User, AuthCredentials, AuthState } from '../types/auth';
import { AuthService } from '../services/auth/AuthService';
import { RegisteredUsersService } from '../services/auth/RegisteredUsersService';
import { generateId } from '../utils/idGenerator';

interface UseAuthReturn extends AuthState {
  login: (credentials: AuthCredentials) => Promise<boolean>;
  register: (params: { email: string; password: string; displayName: string; phoneNumber?: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  isFirebaseReady: boolean;
}

export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });
  const [isFirebaseReady, setIsFirebaseReady] = useState(false);

  useEffect(() => {
    const firebaseAvailable = AuthService.initialize();
    setIsFirebaseReady(firebaseAvailable);

    let mounted = true;
    const unsubscribe = AuthService.onAuthStateChanged((user) => {
      if (!mounted) return;
      if (user) {
        setState({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (credentials: AuthCredentials): Promise<boolean> => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const user = await AuthService.login(credentials);
      await RegisteredUsersService.register({
        id: user.id,
        displayName: user.displayName,
        email: user.email ?? credentials.username,
        phoneNumber: '',
        registeredAt: Date.now(),
      });
      setState({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      setState((prev) => ({ ...prev, isLoading: false, error: message }));
      Alert.alert('Authentication Error', message);
      return false;
    }
  }, []);

  const register = useCallback(
    async (params: { email: string; password: string; displayName: string; phoneNumber?: string }): Promise<boolean> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        let user: User;
        if (AuthService.isAvailable()) {
          user = await AuthService.register(params);
        } else {
          if (!params.phoneNumber) {
            Alert.alert('Registration Error', 'Phone number is required for registration.');
            return false;
          }
          user = {
            id: generateId(),
            username: params.email.split('@')[0],
            displayName: params.displayName,
            email: params.email,
          };
        }

        await RegisteredUsersService.register({
          id: user.id,
          displayName: params.displayName,
          email: params.email,
          phoneNumber: params.phoneNumber ?? '',
          registeredAt: Date.now(),
        });

        setState({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Registration failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        Alert.alert('Registration Error', message);
        return false;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await AuthService.logout();
    } catch {

    }
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  }, []);

  const updateUser = useCallback((user: User) => {
    setState((prev) => ({ ...prev, user }));
    if (user.id && user.id !== 'local-user') {
      AuthService.updateUserProfile(user.id, {
        displayName: user.displayName,
        photoUrl: user.photoUrl,
      });
    }
  }, []);

  return { ...state, login, register, logout, updateUser, isFirebaseReady };
}
