import React, { useState, memo } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
} from 'react-native';
import { colors, borderRadius, spacing } from '../../constants/theme';

interface ChatInputProps {
  onSend: (text: string) => void;
  maxLength?: number;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = memo(
  ({ onSend, maxLength = 500, placeholder = 'Message' }) => {
    const [text, setText] = useState('');

    const handleSend = () => {
      const trimmed = text.trim();
      if (!trimmed) return;
      onSend(trimmed);
      setText('');
    };

    const canSend = text.trim().length > 0;

    return (
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.muted}
          multiline
          maxLength={maxLength}
          accessibilityLabel="Message input"
          accessibilityRole="text"
        />
        {canSend ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  },
);

ChatInput.displayName = 'ChatInput';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: '#ede7f3',
    borderTopWidth: 1,
    borderTopColor: '#d5c4e6',
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    color: colors.text.primary,
    marginRight: spacing.xs,
  },
  sendButton: {
    backgroundColor: colors.primary,
    borderRadius: 25,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  sendText: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: '600',
  },
});
