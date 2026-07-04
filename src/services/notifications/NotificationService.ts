import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Friend } from '../../types/friend';
import { config } from '../../constants/config';

export class NotificationService {
  private static initialized = false;

  static initialize(): void {
    if (NotificationService.initialized) return;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: config.notifications.defaultSound,
        shouldSetBadge: false,
      }),
    });
    NotificationService.initialized = true;
  }

  static async registerPermissions(): Promise<boolean> {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(
        config.notifications.androidChannelId,
        {
          name: 'Yaari Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#6200ee',
        },
      );
    }

    return true;
  }

  static async sendImmediate(params: {
    friend: Friend;
    message: string;
  }): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to reconnect with ${params.friend.name}`,
        body: params.message,
        data: { friendId: params.friend.id },
      },
      trigger: null,
    });
  }

  static async scheduleReconnect(params: {
    friend: Friend;
    hadActivity: boolean;
    daysUntilNotify?: number;
  }): Promise<void> {
    const days = params.daysUntilNotify ?? config.notifications.reconnectDays;
    const triggerDate = new Date();
    triggerDate.setDate(triggerDate.getDate() + days);
    triggerDate.setHours(10, 0, 0, 0);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Reconnect with ${params.friend.name}`,
        body: params.hadActivity
          ? `It's been ${days} days since you last connected. Catch up with ${params.friend.name}!`
          : `You haven't chatted with ${params.friend.name} in a while. Drop a message!`,
        data: { friendId: params.friend.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  }

  static async cancelAllScheduled(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  static async getLastNotificationResponse(): Promise<Notifications.NotificationResponse | null> {
    return Notifications.getLastNotificationResponseAsync();
  }
}
