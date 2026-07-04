import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Message } from '../../types/chat';
import { colors, borderRadius, spacing } from '../../constants/theme';
import { StatusIcon } from './StatusIcon';
import { formatMessageTime } from '../../utils/date';

interface MessageBubbleProps {
  message: Message;
  friendAvatar?: string | number;
}

export const MessageBubble: React.FC<MessageBubbleProps> = memo(
  ({ message, friendAvatar }) => {
    const isUser = message.sender === 'user';

    return (
      <View
        style={[
          styles.row,
          isUser ? styles.userRow : styles.friendRow,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.friendBubble,
          ]}
        >
          <Text
            style={[
              styles.text,
              isUser ? styles.userText : styles.friendText,
            ]}
          >
            {message.text}
          </Text>
          <View style={styles.meta}>
            <Text style={styles.timestamp}>
              {formatMessageTime(message.timestamp)}
            </Text>
            {isUser && <StatusIcon status={message.status} />}
          </View>
        </View>
      </View>
    );
  },
);

MessageBubble.displayName = 'MessageBubble';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 3,
    maxWidth: '85%',
  },
  userRow: { alignSelf: 'flex-end' },
  friendRow: { alignSelf: 'flex-start' },
  bubble: {
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 80,
  },
  userBubble: {
    backgroundColor: colors.chat.userBubble,
    borderBottomRightRadius: 2,
  },
  friendBubble: {
    backgroundColor: colors.chat.friendBubble,
    borderBottomLeftRadius: 2,
  },
  text: {
    fontSize: 15,
    color: colors.text.primary,
    lineHeight: 20,
  },
  userText: { color: colors.text.primary },
  friendText: { color: colors.text.primary },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 2,
    gap: 3,
  },
  timestamp: {
    fontSize: 11,
    color: colors.chat.dateText,
  },
});
