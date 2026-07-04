import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { Friend } from '../types/friend';
import { NotificationService } from '../services/notifications/NotificationService';
import { AI_MESSAGES_TEMPLATES } from '../constants/mockData';

interface UseNotificationsReturn {
  notificationMessages: Record<string, string>;
  notificationVisibility: Record<string, boolean>;
  permissionsGranted: boolean;
  toggleVisibility: (friendId: string) => void;
  analyzeAndNotify: (friend: Friend) => void;
}

function generateAIMessage(friend: Friend): string {
  const templates = AI_MESSAGES_TEMPLATES;
  return templates[Math.floor(Math.random() * templates.length)](friend);
}

export function useNotifications(friends: Friend[]): UseNotificationsReturn {
  const [notificationMessages, setNotificationMessages] = useState<
    Record<string, string>
  >({});
  const [notificationVisibility, setNotificationVisibility] = useState<
    Record<string, boolean>
  >({});
  const [permissionsGranted, setPermissionsGranted] = useState(false);

  useEffect(() => {
    const messages: Record<string, string> = {};
    friends.forEach((f) => {
      messages[f.id] = generateAIMessage(f);
    });
    setNotificationMessages(messages);

    NotificationService.initialize();
    NotificationService.registerPermissions().then((granted) => {
      setPermissionsGranted(granted);
      if (!granted) {
        Alert.alert('Permission Denied', 'Yaari needs notification access to remind you about friends.');
      }
    });
  }, [friends]);

  const toggleVisibility = useCallback((friendId: string) => {
    setNotificationVisibility((prev) => ({
      ...prev,
      [friendId]: !prev[friendId],
    }));
  }, []);

  const analyzeAndNotify = useCallback((friend: Friend) => {
    Alert.alert(
      'Yaari AI Engine',
      'Analyzing your connection history... Notification will arrive in 3 seconds.',
    );

    const message = generateAIMessage(friend);
    setTimeout(async () => {
      await NotificationService.sendImmediate({
        friend,
        message,
      });
    }, 3000);
  }, []);

  return {
    notificationMessages,
    notificationVisibility,
    permissionsGranted,
    toggleVisibility,
    analyzeAndNotify,
  };
}
