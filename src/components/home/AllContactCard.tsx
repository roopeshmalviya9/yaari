import React, { memo, useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InvitableContact, RegisteredContact } from '../../hooks/useFriends';
import { colors, borderRadius, spacing, shadows } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { Button } from '../shared/Button';

interface AllContactCardProps {
  contact: InvitableContact | RegisteredContact;
  isRegistered: boolean;
  onInvite?: (contact: InvitableContact) => void;
  onChat?: (contact: RegisteredContact) => void;
}

export const AllContactCard: React.FC<AllContactCardProps> = memo(
  ({ contact, isRegistered, onInvite, onChat }) => {
    const handleAction = useCallback(() => {
      if (isRegistered && onChat) {
        onChat(contact as RegisteredContact);
      } else if (!isRegistered && onInvite) {
        onInvite(contact as InvitableContact);
      }
    }, [contact, isRegistered, onChat, onInvite]);

    return (
      <View style={styles.wrapper}>
        <View style={styles.card}>
          <Avatar
            uri={contact.photoUrl}
            size={45}
            name={contact.name}
          />

          <View style={styles.info}>
            <Text style={styles.name}>{contact.name}</Text>
            <Text style={styles.phone}>{contact.phoneNumber}</Text>
            <Text style={styles.status}>
              {isRegistered ? 'On Yaari' : 'Not on Yaari yet'}
            </Text>
          </View>

          {isRegistered ? (
            <Button
              title="Chat"
              onPress={handleAction}
              variant="primary"
              size="sm"
              style={styles.actionBtn}
            />
          ) : (
            <Button
              title="Invite"
              onPress={handleAction}
              variant="secondary"
              size="sm"
              style={styles.actionBtn}
            />
          )}
        </View>
      </View>
    );
  },
);

AllContactCard.displayName = 'AllContactCard';

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text.primary },
  phone: { fontSize: 12, color: colors.text.secondary, marginTop: 1 },
  status: {
    fontSize: 12,
    color: colors.text.muted,
    marginTop: 2,
  },
  actionBtn: {
    paddingHorizontal: spacing.md,
  },
});
