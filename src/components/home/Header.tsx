import React, { memo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { colors, spacing } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { Button } from '../shared/Button';

interface HeaderProps {
  userName?: string;
  userPhotoUrl?: string;
  onLogout: () => void;
  onProfilePress: () => void;
  onSyncContacts?: () => void;
  isSyncing?: boolean;
}

export const Header: React.FC<HeaderProps> = memo(
  ({ userName, userPhotoUrl, onLogout, onProfilePress, onSyncContacts, isSyncing }) => {
    return (
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onProfilePress}
          style={styles.profileBtn}
          accessibilityRole="button"
          accessibilityLabel="Your profile"
        >
          <Avatar
            uri={userPhotoUrl}
            name={userName}
            size={36}
          />
        </TouchableOpacity>

        <Text style={styles.title}>Yaari</Text>

        <View style={styles.actions}>
          {onSyncContacts && (
            <TouchableOpacity
              onPress={onSyncContacts}
              style={styles.syncBtn}
              disabled={isSyncing}
              accessibilityRole="button"
              accessibilityLabel="Sync contacts"
            >
              <Text style={styles.syncText}>
                {isSyncing ? '\u23F3' : '\uD83D\uDD04'}
              </Text>
            </TouchableOpacity>
          )}
          <Button
            title="Log Out"
            onPress={onLogout}
            variant="ghost"
            size="sm"
            style={styles.logoutBtn}
            textStyle={styles.logoutText}
          />
        </View>
      </View>
    );
  },
);

Header.displayName = 'Header';

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    padding: spacing.xl,
    paddingTop: 60,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  profileBtn: {
    position: 'absolute',
    left: spacing.xl,
    top: 58,
  },
  title: {
    color: colors.text.inverse,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: spacing.sm,
    top: 58,
  },
  syncBtn: {
    padding: spacing.sm,
    marginRight: spacing.xs,
  },
  syncText: {
    fontSize: 18,
  },
  logoutBtn: {
  },
  logoutText: {
    color: colors.text.inverse,
    fontSize: 14,
  },
});
