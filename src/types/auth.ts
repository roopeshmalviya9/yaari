export interface User {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  photoUrl?: string;
  createdAt?: number;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
  refreshToken?: string;
  expiresAt: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
