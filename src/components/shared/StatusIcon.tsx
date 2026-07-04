import React, { memo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { MessageStatus } from '../../types/chat';
import { colors } from '../../constants/theme';

interface StatusIconProps {
  status: MessageStatus;
}

export const StatusIcon: React.FC<StatusIconProps> = memo(({ status }) => {
  if (status === 'sending') {
    return <Text style={styles.icon}>{'\u23F3'}</Text>;
  }
  if (status === 'sent') {
    return <Text style={styles.icon}>{'\u2713'}</Text>;
  }
  if (status === 'delivered') {
    return <Text style={styles.icon}>{'\u2713\u2713'}</Text>;
  }
  return <Text style={[styles.icon, styles.read]}>{'\u2713\u2713'}</Text>;
});

StatusIcon.displayName = 'StatusIcon';

const styles = StyleSheet.create({
  icon: {
    fontSize: 11,
    color: colors.chat.dateText,
  },
  read: {
    color: colors.primary,
  },
});
