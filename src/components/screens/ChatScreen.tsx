import React, { useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Text,
} from 'react-native';
import { Friend } from '../../types/friend';
import { Message, CallType } from '../../types/chat';
import { colors, spacing } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { MessageBubble } from '../shared/MessageBubble';
import { DateSeparator } from '../shared/DateSeparator';
import { TypingIndicator } from '../shared/TypingIndicator';
import { ChatInput } from '../shared/ChatInput';
import { formatDateSeparator, shouldShowDateSeparator } from '../../utils/date';

interface ChatScreenProps {
  friend: Friend;
  messages: Message[];
  isTyping: boolean;
  onSend: (friendId: string, text: string) => void;
  onStartCall: (friendId: string, callType: CallType) => void;
  onBack: () => void;
}

export const ChatScreenComponent: React.FC<ChatScreenProps> = ({
  friend,
  messages,
  isTyping,
  onSend,
  onStartCall,
  onBack,
}) => {
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0 || isTyping) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length, isTyping]);

  const handleSend = useCallback(
    (text: string) => onSend(friend.id, text),
    [friend.id, onSend],
  );

  const renderMessage = useCallback(
    ({ item, index }: { item: Message; index: number }) => {
      const showDate = shouldShowDateSeparator(messages, index);
      return (
        <View>
          {showDate && <DateSeparator label={formatDateSeparator(item.timestamp)} />}
          <MessageBubble
            message={item}
            friendAvatar={
              item.sender === 'friend' ? friend.photoUrl : undefined
            }
          />
        </View>
      );
    },
    [messages, friend.photoUrl],
  );

  const renderFooter = useCallback(() => {
    if (!isTyping) return null;
    return <TypingIndicator friendAvatar={friend.photoUrl} />;
  }, [isTyping, friend.photoUrl]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backText}>{'\u2190'}</Text>
        </TouchableOpacity>

        <Avatar uri={friend.photoUrl} size={40} />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{friend.name}</Text>
          <Text style={styles.headerStatus}>
            {isTyping ? 'typing...' : 'online'}
          </Text>
        </View>

        <View style={styles.callBtns}>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => onStartCall(friend.id, 'audio')}
            accessibilityRole="button"
            accessibilityLabel="Audio call"
          >
            <Text style={styles.callBtnText}>{'\uD83C\uDFA7'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.callBtn, styles.videoBtn]}
            onPress={() => onStartCall(friend.id, 'video')}
            accessibilityRole="button"
            accessibilityLabel="Video call"
          >
            <Text style={styles.callBtnText}>{'\uD83D\uDCF9'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      <ChatInput onSend={handleSend} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3edf7' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  backBtn: { padding: 8, marginRight: 4 },
  backText: { fontSize: 22, color: colors.text.inverse, fontWeight: '700' },
  headerInfo: { flex: 1, marginLeft: 10 },
  headerName: { fontSize: 17, fontWeight: '600', color: colors.text.inverse },
  headerStatus: { fontSize: 12, color: '#c4b5fd', marginTop: 1 },
  callBtns: { flexDirection: 'row', gap: 6 },
  callBtn: {
    padding: 10,
    backgroundColor: colors.translucentWhite,
    borderRadius: 25,
  },
  videoBtn: { backgroundColor: 'rgba(255,255,255,0.15)' },
  callBtnText: { fontSize: 18 },
  messagesList: {
    paddingHorizontal: 10,
    paddingVertical: spacing.sm,
    flexGrow: 1,
  },
});
