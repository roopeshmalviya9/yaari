import React, { memo } from 'react';
import {
  StyleSheet,
  View,
  ActivityIndicator,
  Text,
  Modal,
} from 'react-native';
import { colors, spacing, borderRadius } from '../../constants/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = memo(
  ({ visible, message }) => {
    if (!visible) return null;

    return (
      <Modal transparent animationType="fade" visible={visible}>
        <View style={styles.overlay}>
          <View style={styles.container}>
            <ActivityIndicator size="large" color={colors.primary} />
            {message && <Text style={styles.text}>{message}</Text>}
          </View>
        </View>
      </Modal>
    );
  },
);

LoadingOverlay.displayName = 'LoadingOverlay';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    minWidth: 150,
  },
  text: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
