import React, { memo } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { colors, borderRadius, spacing } from '../../constants/theme';
import { FaceMatchingProgress } from '../../hooks/useFaceMatching';

interface ScanningBannerProps {
  progress: FaceMatchingProgress;
}

export const ScanningBanner: React.FC<ScanningBannerProps> = memo(
  ({ progress }) => {
    if (progress.stage === 'idle' || progress.stage === 'complete') return null;

    return (
      <View style={styles.banner}>
        <ActivityIndicator size="small" color={colors.primary} />
        <View style={styles.textContainer}>
          <Text style={styles.text}>{progress.message}</Text>
          {progress.total > 0 && (
            <Text style={styles.progress}>
              {Math.round((progress.progress / progress.total) * 100)}%
            </Text>
          )}
        </View>
      </View>
    );
  },
);

ScanningBanner.displayName = 'ScanningBanner';

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    paddingHorizontal: spacing.xl,
    marginHorizontal: 15,
    marginTop: 10,
    borderRadius: borderRadius.sm,
  },
  textContainer: {
    flex: 1,
    marginLeft: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '500',
    flex: 1,
  },
  progress: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
});
