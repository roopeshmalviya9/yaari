import React, { useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Friend } from '../../types/friend';
import { colors, borderRadius, spacing, shadows } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { Button } from '../shared/Button';

interface ContactProfileScreenProps {
  friend: Friend;
  onBack: () => void;
  onStartCall: (friendId: string, callType: 'audio' | 'video') => void;
  onChatPress: (friend: Friend) => void;
}

export const ContactProfileScreenComponent: React.FC<ContactProfileScreenProps> = ({
  friend,
  onBack,
  onStartCall,
  onChatPress,
}) => {
  const handleBlock = useCallback(() => {
    Alert.alert(
      'Block Contact',
      `Are you sure you want to block ${friend.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Blocked', `${friend.name} has been blocked.`),
        },
      ],
    );
  }, [friend.name]);

  const handleAudioCall = useCallback(
    () => onStartCall(friend.id, 'audio'),
    [friend.id, onStartCall],
  );
  const handleVideoCall = useCallback(
    () => onStartCall(friend.id, 'video'),
    [friend.id, onStartCall],
  );
  const handleChat = useCallback(() => onChatPress(friend), [friend, onChatPress]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Button
          title={'\u2190 Back'}
          onPress={onBack}
          variant="ghost"
          size="sm"
          textStyle={styles.backText}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <Avatar uri={friend.photoUrl} size={110} />
          <Text style={styles.name}>{friend.name}</Text>
          <Text style={styles.username}>{friend.username}</Text>
        </View>

        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleAudioCall}
            accessibilityRole="button"
            accessibilityLabel="Audio call"
          >
            <Text style={styles.actionIcon}>{'\uD83D\uDCDE'}</Text>
            <Text style={styles.actionLabel}>Audio Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleVideoCall}
            accessibilityRole="button"
            accessibilityLabel="Video call"
          >
            <Text style={styles.actionIcon}>{'\uD83D\uDCF9'}</Text>
            <Text style={styles.actionLabel}>Video Call</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleChat}
            accessibilityRole="button"
            accessibilityLabel="Chat"
          >
            <Text style={styles.actionIcon}>{'\uD83D\uDCAC'}</Text>
            <Text style={styles.actionLabel}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, styles.blockCard]}
            onPress={handleBlock}
            accessibilityRole="button"
            accessibilityLabel="Block contact"
          >
            <Text style={styles.actionIcon}>{'\uD83D\uDEAB'}</Text>
            <Text style={[styles.actionLabel, styles.blockLabel]}>Block</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>About</Text>
          <Text style={styles.infoText}>
            Last spoken {friend.lastContactDays} days ago
          </Text>
          <Text style={styles.infoText}>{friend.chatContext}</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 60,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  backText: { color: colors.text.inverse, fontSize: 16, fontWeight: '600' },
  content: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  profileSection: {
    alignItems: 'center',
    marginTop: spacing.xxxl,
    marginBottom: spacing.xxl,
  },
  name: { fontSize: 24, fontWeight: '700', color: colors.text.primary, marginTop: spacing.md },
  username: { fontSize: 15, color: colors.text.secondary, marginTop: spacing.xs },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxl,
  },
  actionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    width: '45%',
    ...shadows.sm,
  },
  blockCard: { backgroundColor: colors.errorLight },
  actionIcon: { fontSize: 28, marginBottom: spacing.xs },
  actionLabel: { fontSize: 14, fontWeight: '600', color: colors.text.primary },
  blockLabel: { color: colors.error },
  infoSection: { width: '100%', paddingHorizontal: spacing.xxl },
  infoTitle: { fontSize: 16, fontWeight: '700', color: colors.text.primary, marginBottom: spacing.sm },
  infoText: { fontSize: 14, color: colors.text.secondary, lineHeight: 20, marginBottom: spacing.xs },
});
