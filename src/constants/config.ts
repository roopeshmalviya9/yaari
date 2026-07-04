export const config = {
  appName: 'Yaari',
  version: '1.0.0',
  api: {
    baseUrl: __DEV__ ? 'http://localhost:3000/api' : 'https://api.yaari.app',
    timeout: 10000,
    retries: 2,
    retryDelay: 1000,
  },
  firebase: {
    enabled: false,
    allowCreation: true,
  },
  storage: {
    keys: {
      authSession: '@yaari/auth_session',
      friends: '@yaari/friends',
      messages: '@yaari/messages',
      memoryPhotos: '@yaari/memory_photos',
      chatSessions: '@yaari/chat_sessions',
      callLogs: '@yaari/call_logs',
      settings: '@yaari/settings',
      onboardingComplete: '@yaari/onboarding_complete',
      registeredUsers: '@yaari/registered_users',
    },
  },
  faceMatching: {
    maxGalleryPhotos: 50,
    similarityThreshold: 0.5,
    modelScoreThreshold: 0.5,
  },
  notifications: {
    reconnectDays: 3,
    defaultSound: true,
    androidChannelId: 'yaari-alerts',
  },
  limits: {
    maxMessageLength: 500,
    maxFriends: 100,
    maxMemoryPhotosPerFriend: 20,
  },
};
