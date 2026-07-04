import React, { memo } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import { colors, borderRadius, spacing } from '../../constants/theme';

interface MemoryCardProps {
  photoUri: string;
  message: string;
}

export const MemoryCard: React.FC<MemoryCardProps> = memo(
  ({ photoUri, message }) => {
    return (
      <View style={styles.card}>
        <Image source={{ uri: photoUri }} style={styles.photo} />
        <Text style={styles.message}>{message}</Text>
      </View>
    );
  },
);

MemoryCard.displayName = 'MemoryCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f9f5ff',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  photo: {
    width: '100%',
    height: 140,
    borderRadius: borderRadius.sm,
    marginBottom: 10,
    backgroundColor: colors.borderLight,
  },
  message: {
    fontSize: 14,
    color: colors.text.primary,
    lineHeight: 20,
  },
});
