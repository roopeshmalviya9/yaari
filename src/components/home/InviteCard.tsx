import React, { memo, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { InvitableContact } from '../../hooks/useFriends';
import { colors, borderRadius, spacing, shadows } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { Button } from '../shared/Button';

interface InviteCardProps {
  contact: InvitableContact;
  onInvite: (contact: InvitableContact) => void;
}

export const InviteCard: React.FC<InviteCardProps> = memo(
  ({ contact, onInvite }) => {
    const handleInvite = useCallback(
      () => onInvite(contact),
      [contact, onInvite],
    );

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
            <Text style={styles.status}>Not on Yaari yet</Text>
          </View>

          <Button
            title="Invite"
            onPress={handleInvite}
            variant="secondary"
            size="sm"
            style={styles.inviteBtn}
          />
        </View>
      </View>
    );
  },
);

InviteCard.displayName = 'InviteCard';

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
  status: {
    fontSize: 12,
    color: colors.text.muted,
    marginTop: 2,
  },
  inviteBtn: {
    paddingHorizontal: spacing.md,
  },
});
