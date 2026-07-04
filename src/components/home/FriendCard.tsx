import React, { memo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Friend } from '../../types/friend';
import { colors, borderRadius, spacing, shadows } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { MemoryCard } from './MemoryCard';

interface FriendCardProps {
  friend: Friend;
  memoryPhoto: string;
  notificationMessage: string;
  isNotificationVisible: boolean;
  onNotifyPress: (friend: Friend) => void;
  onChatPress: (friend: Friend) => void;
  onProfilePress: (friend: Friend) => void;
  onToggleNotification: (friendId: string) => void;
}

export const FriendCard: React.FC<FriendCardProps> = memo(
  ({
    friend,
    memoryPhoto,
    notificationMessage,
    isNotificationVisible,
    onNotifyPress,
    onChatPress,
    onProfilePress,
    onToggleNotification,
  }) => {
    const handleProfile = useCallback(
      () => onProfilePress(friend),
      [friend, onProfilePress],
    );
    const handleNotify = useCallback(
      () => onNotifyPress(friend),
      [friend, onNotifyPress],
    );
    const handleChat = useCallback(
      () => onChatPress(friend),
      [friend, onChatPress],
    );
    const handleToggle = useCallback(
      () => onToggleNotification(friend.id),
      [friend.id, onToggleNotification],
    );

    return (
      <View style={styles.wrapper}>
        <View style={styles.card}>
          <TouchableOpacity
            onPress={handleProfile}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`${friend.name} profile`}
          >
            <Avatar uri={friend.photoUrl} size={55} />
          </TouchableOpacity>

          <View style={styles.info}>
            <Text style={styles.name}>{friend.name}</Text>
            <Text style={styles.days}>
              Last spoken: {friend.lastContactDays} days ago
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={handleNotify}
              accessibilityRole="button"
              accessibilityLabel={`Notify ${friend.name}`}
            >
              <Text style={styles.iconText}>{'\uD83D\uDD14'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.iconBtn, styles.chatBtn]}
              onPress={handleChat}
              accessibilityRole="button"
              accessibilityLabel={`Chat with ${friend.name}`}
            >
              <Text style={styles.iconText}>{'\uD83D\uDCAC'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={handleToggle}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={isNotificationVisible ? 'Hide memory' : 'Show memory'}
        >
          <Text style={styles.toggleIcon}>
            {isNotificationVisible ? '\uD83D\uDC41\u200D\uD83D\uDDE8' : '\uD83D\uDC41\uFE0F\u200D\uD83D\uDDE8\uFE0F'}
          </Text>
          <Text style={styles.toggleText}>
            {isNotificationVisible ? 'Hide' : 'Show'}
          </Text>
        </TouchableOpacity>

        {isNotificationVisible && (
          <View style={styles.memoryContainer}>
            <MemoryCard
              photoUri={memoryPhoto}
              message={notificationMessage}
            />
          </View>
        )}
      </View>
    );
  },
);

FriendCard.displayName = 'FriendCard';

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 15,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    ...shadows.md,
  },
  info: { flex: 1, marginLeft: 15 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text.primary },
  days: {
    fontSize: 13,
    color: colors.error,
    fontWeight: '500',
    marginTop: spacing.xs,
  },
  actions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: {
    padding: 10,
    marginHorizontal: 5,
    backgroundColor: colors.borderLight,
    borderRadius: 25,
  },
  chatBtn: { backgroundColor: '#e8f0fe' },
  iconText: { fontSize: 18 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: 15,
    marginTop: 2,
  },
  toggleIcon: { fontSize: 14, marginRight: 6 },
  toggleText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  memoryContainer: {
    paddingHorizontal: 15,
    marginTop: spacing.xs,
  },
});
