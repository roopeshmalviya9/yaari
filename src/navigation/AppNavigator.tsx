import React, { useCallback, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useChat } from '../hooks/useChat';
import { useFriends } from '../hooks/useFriends';
import { useFaceMatching } from '../hooks/useFaceMatching';
import { useNotifications } from '../hooks/useNotifications';
import { Screen } from './types';
import { Friend } from '../types/friend';
import { RegisteredContact } from '../hooks/useFriends';
import { CallType } from '../types/chat';
import * as ImagePicker from 'expo-image-picker';
import { MediaPermissionService } from '../services/media/MediaPermissionService';
import { FALLBACK_MEMORY_PHOTOS } from '../constants/mockData';

import { LoginScreen } from '../components/screens/LoginScreen';
import { HomeScreen } from '../components/screens/HomeScreen';
import { ChatScreenComponent } from '../components/screens/ChatScreen';
import { CallScreenComponent } from '../components/screens/CallScreen';
import { ContactProfileScreenComponent } from '../components/screens/ContactProfileScreen';
import { LoadingOverlay } from '../components/shared/LoadingOverlay';
import { ErrorBoundary } from '../components/shared/ErrorBoundary';

export const AppNavigator: React.FC = () => {
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
    login,
    register,
    logout,
    updateUser,
    isFirebaseReady,
  } = useAuth();
  const { friends, isLoading: friendsLoading, syncFromContacts, isSyncing, invitableContacts, inviteContact, registeredContacts, addFriend } = useFriends();
  const chat = useChat();
  const faceMatching = useFaceMatching();
  const notifications = useNotifications(friends);
  const prevScreen = useRef<string>('home');

  const [screen, setScreen] = React.useState<Screen>({ name: 'home' });

  useEffect(() => {
    if (isAuthenticated && friends.length > 0 && !faceMatching.matchingInProgress) {
      const hasPhotos = friends.some((f) => faceMatching.getMemoryPhoto(f.id, FALLBACK_MEMORY_PHOTOS) !== FALLBACK_MEMORY_PHOTOS[f.id]);
      if (!hasPhotos) {
        faceMatching.startMatching(friends);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, friends.length]);

  const handleProfilePress = useCallback((friend: Friend) => {
    setScreen({ name: 'contactProfile', friend });
  }, []);

  const handleChatPress = useCallback((friend: Friend) => {
    setScreen({ name: 'chat', friend });
  }, []);

  const handleChatFromContact = useCallback((contact: RegisteredContact) => {
    const existing = friends.find((f) => f.phoneNumber && normalizePhone(f.phoneNumber) === normalizePhone(contact.phoneNumber));
    if (existing) {
      setScreen({ name: 'chat', friend: existing });
    } else {
      const newFriend = addFriend({
        name: contact.name,
        username: `@${contact.name.toLowerCase().replace(/\s+/g, '')}`,
        lastContactDays: 0,
        photoUrl: contact.photoUrl ?? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        chatContext: '',
        phoneNumber: contact.phoneNumber,
      });
      setScreen({ name: 'chat', friend: newFriend });
    }
  }, [friends, addFriend]);

  function normalizePhone(phone: string): string {
    return phone.replace(/[\s\-\(\)]/g, '');
  }

  const handleBack = useCallback(() => {
    const current = screen;
    if (current.name !== 'home') {
      if (current.name === 'chat' || current.name === 'contactProfile') {
        chat.endSession(current.friend);
      }
    }
    prevScreen.current = 'home';
    setScreen({ name: 'home' });
  }, [screen, chat]);

  const handleStartCall = useCallback(
    (friendId: string, callType: CallType) => {
      const friend = friends.find((f) => f.id === friendId);
      if (!friend) return;
      const call = chat.startCall(friendId, callType);
      setScreen({ name: 'call', friend, callType, callLog: call });
    },
    [friends, chat],
  );

  const handleEndCall = useCallback(() => {
  }, []);

  const handleProfilePhotoPress = useCallback(async () => {
    const granted = await MediaPermissionService.requestGallery();
    if (!granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      updateUser({
        ...user!,
        photoUrl: result.assets[0].uri,
      });
    }
  }, [user, updateUser]);

  if (authLoading || friendsLoading) {
    return <LoadingOverlay visible message="Loading..." />;
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLogin={(email, password) => login({ username: email, password })}
        onRegister={(params) => register(params)}
        loading={authLoading}
        isFirebaseReady={isFirebaseReady}
      />
    );
  }

  if (screen.name === 'contactProfile') {
    return (
      <ErrorBoundary>
        <ContactProfileScreenComponent
          friend={screen.friend}
          onBack={handleBack}
          onStartCall={handleStartCall}
          onChatPress={handleChatPress}
        />
      </ErrorBoundary>
    );
  }

  if (screen.name === 'chat') {
    return (
      <ErrorBoundary>
        <ChatScreenComponent
          friend={screen.friend}
          messages={chat.getMessages(screen.friend.id)}
          onSend={chat.sendMessage}
          onStartCall={handleStartCall}
          onBack={handleBack}
          isTyping={chat.typingFriends[screen.friend.id] || false}
        />
      </ErrorBoundary>
    );
  }

  if (screen.name === 'call') {
    return (
      <ErrorBoundary>
        <CallScreenComponent
          friend={screen.friend}
          callType={screen.callType}
          callLog={screen.callLog}
          onEndCall={handleEndCall}
          onBack={handleBack}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <HomeScreen
        friends={friends}
        user={user!}
        notificationMessages={notifications.notificationMessages}
        notificationVisibility={notifications.notificationVisibility}
        faceMatchingProgress={faceMatching.progress}
        faceMatchingInProgress={faceMatching.matchingInProgress}
        getMemoryPhoto={(friendId) =>
          faceMatching.getMemoryPhoto(friendId, FALLBACK_MEMORY_PHOTOS)
        }
        onNotifyPress={notifications.analyzeAndNotify}
        onChatPress={handleChatPress}
        onProfilePress={handleProfilePress}
        onToggleNotification={notifications.toggleVisibility}
        onLogout={logout}
        onProfilePhotoPress={handleProfilePhotoPress}
        onSyncContacts={syncFromContacts}
        isSyncing={isSyncing}
        invitableContacts={invitableContacts}
        onInviteContact={inviteContact}
        registeredContacts={registeredContacts}
        onChatFromContact={handleChatFromContact}
      />
    </ErrorBoundary>
  );
};
