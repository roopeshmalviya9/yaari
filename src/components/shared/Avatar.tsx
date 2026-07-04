import React, { memo } from 'react';
import {
  StyleSheet,
  View,
  Image,
  Text,
  ImageSourcePropType,
} from 'react-native';
import { colors } from '../../constants/theme';

interface AvatarProps {
  uri?: string | number;
  name?: string;
  size?: number;
  accessibilityLabel?: string;
}

export const Avatar: React.FC<AvatarProps> = memo(
  ({ uri, name, size = 48, accessibilityLabel }) => {
    const source: ImageSourcePropType | null =
      uri !== undefined && uri !== null
        ? typeof uri === 'number'
          ? uri
          : { uri }
        : null;

    const innerSize = size - 4;

    if (!source) {
      return (
        <View
          style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2 }]}
          accessibilityRole="image"
          accessibilityLabel={accessibilityLabel || name || 'Avatar'}
        >
          <Text
            style={[
              styles.placeholderText,
              { fontSize: size * 0.4 },
            ]}
          >
            {(name || '?').charAt(0).toUpperCase()}
          </Text>
        </View>
      );
    }

    return (
      <Image
        source={source}
        style={[
          styles.image,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel || name || 'Avatar'}
      />
    );
  },
);

Avatar.displayName = 'Avatar';

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.borderLight,
  },
  placeholder: {
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.translucentWhite,
  },
  placeholderText: {
    color: colors.primary,
    fontWeight: '700',
  },
});
