import React, { useEffect, useRef, memo } from 'react';
import { StyleSheet, View, Animated } from 'react-native';
import { colors, borderRadius, spacing } from '../../constants/theme';
import { Avatar } from './Avatar';

interface TypingIndicatorProps {
  friendAvatar?: string | number;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = memo(
  ({ friendAvatar }) => {
    const dot1 = useRef(new Animated.Value(0)).current;
    const dot2 = useRef(new Animated.Value(0)).current;
    const dot3 = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const anim = (dot: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dot, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(dot, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
          ]),
        );
      const a1 = anim(dot1, 0);
      const a2 = anim(dot2, 200);
      const a3 = anim(dot3, 400);
      a1.start();
      a2.start();
      a3.start();
      return () => {
        a1.stop();
        a2.stop();
        a3.stop();
      };
    }, [dot1, dot2, dot3]);

    const getStyle = (dot: Animated.Value) => ({
      opacity: dot.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 1],
      }),
      transform: [
        {
          translateY: dot.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -3],
          }),
        },
      ],
    });

    return (
      <View style={styles.container}>
        <Avatar uri={friendAvatar} size={28} />
        <View style={styles.bubble}>
          <Animated.Text style={[styles.dot, getStyle(dot1)]}>
            {'\u25CF'}
          </Animated.Text>
          <Animated.Text style={[styles.dot, getStyle(dot2)]}>
            {'\u25CF'}
          </Animated.Text>
          <Animated.Text style={[styles.dot, getStyle(dot3)]}>
            {'\u25CF'}
          </Animated.Text>
        </View>
      </View>
    );
  },
);

TypingIndicator.displayName = 'TypingIndicator';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    marginTop: 2,
    paddingLeft: 4,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginLeft: 8,
    gap: 3,
  },
  dot: {
    fontSize: 8,
    color: colors.chat.typingDot,
  },
});
