export const colors = {
  primary: '#6200ee',
  primaryLight: '#ede7f6',
  primaryDark: '#3700b3',
  secondary: '#03dac6',
  background: '#f8f9fa',
  surface: '#ffffff',
  error: '#dc3545',
  errorLight: '#fff5f5',
  success: '#28a745',
  warning: '#ffc107',
  text: {
    primary: '#212529',
    secondary: '#6c757d',
    inverse: '#ffffff',
    muted: '#adb5bd',
    link: '#6200ee',
  },
  border: '#dee2e6',
  borderLight: '#e9ecef',
  chat: {
    userBubble: '#e8def8',
    friendBubble: '#ffffff',
    typingDot: '#7c5c9e',
    dateBadge: '#e8def8',
    dateText: '#5e3a8c',
  },
  call: {
    background: '#1a1a2e',
    connected: '#a8d8d1',
    endCall: '#dc3545',
    controlBg: 'rgba(255,255,255,0.1)',
    activeControl: 'rgba(52,183,241,0.3)',
  },
  overlay: 'rgba(0,0,0,0.4)',
  translucentWhite: 'rgba(255,255,255,0.2)',
  shadow: '#000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  round: 50,
};

export const typography = {
  h1: { fontSize: 32, fontWeight: '700' as const },
  h2: { fontSize: 24, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 11, fontWeight: '500' as const },
  button: { fontSize: 17, fontWeight: '700' as const },
  label: { fontSize: 14, fontWeight: '600' as const },
};

export const shadows = {
  sm: {
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  md: {
    elevation: 3,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  lg: {
    elevation: 4,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
};
