import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { colors, borderRadius, spacing, shadows } from '../../constants/theme';
import { Button } from '../shared/Button';
import { AuthService } from '../../services/auth/AuthService';

interface LoginScreenProps {
  onLogin: (username: string, password: string) => Promise<boolean>;
  onRegister?: (params: {
    email: string;
    password: string;
    displayName: string;
    phoneNumber: string;
  }) => Promise<boolean>;
  loading: boolean;
  isFirebaseReady?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onRegister,
  loading,
  isFirebaseReady = false,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSubmit = useCallback(async () => {
    if (!email.trim() || !password.trim()) return;
    if (mode === 'register' && !displayName.trim()) return;
    if (mode === 'register' && !phoneNumber.trim()) return;

    if (mode === 'register' && onRegister) {
      await onRegister({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        phoneNumber: phoneNumber.trim(),
      });
    } else {
      await onLogin(email.trim(), password);
    }
  }, [email, password, displayName, phoneNumber, mode, onLogin, onRegister]);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  }, []);

  const canSubmit = mode === 'login'
    ? email.trim().length > 0 && password.trim().length > 0
    : email.trim().length > 0 &&
      password.trim().length > 0 &&
      displayName.trim().length > 0 &&
      phoneNumber.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Yaari</Text>
        <Text style={styles.subtitle}>
          {mode === 'login' ? 'Welcome back! Sign in to continue.' : 'Create your account to get started.'}
        </Text>

        {mode === 'register' && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Display Name"
              placeholderTextColor={colors.text.muted}
              value={displayName}
              onChangeText={setDisplayName}
              autoCapitalize="words"
              autoCorrect={false}
              accessibilityLabel="Display name"
              accessibilityRole="text"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor={colors.text.muted}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Phone number"
              accessibilityRole="text"
            />
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.text.muted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Email"
          accessibilityRole="text"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.text.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Password"
          accessibilityRole="text"
        />

        <Button
          title={
            loading
              ? mode === 'login' ? 'Signing in...' : 'Creating account...'
              : mode === 'login' ? 'Sign In' : 'Create Account'
          }
          onPress={handleSubmit}
          loading={loading}
          disabled={!canSubmit}
          size="lg"
          style={styles.button}
        />

        <TouchableOpacity
          onPress={toggleMode}
          style={styles.toggleButton}
          accessibilityRole="button"
          accessibilityLabel={mode === 'login' ? 'Switch to register' : 'Switch to sign in'}
        >
          <Text style={styles.toggleText}>
            {mode === 'login'
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Sign In'}
          </Text>
        </TouchableOpacity>

        {AuthService.isDevMode() && (
          <Text style={styles.hint}>
            Dev mode: yaari / yaari123
          </Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xxxl,
    ...shadows.lg,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 15,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 28,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 14,
  },
  button: {
    marginTop: 6,
  },
  toggleButton: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  hint: {
    fontSize: 13,
    color: colors.text.muted,
    textAlign: 'center',
    marginTop: 20,
  },
});
