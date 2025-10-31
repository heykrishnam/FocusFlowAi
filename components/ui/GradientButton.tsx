import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { ButtonProps, Text } from 'react-native-paper';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';

interface GradientButtonProps extends Omit<ButtonProps, 'children'> {
  title: string;
  onPress: () => void;
  gradient?: Readonly<[string, string, ...string[]]>;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  gradient = ['#6366F1', '#8B5CF6'] as const,
  disabled = false,
  loading = false,
  style,
  fullWidth = false,
  ...props
}) => {
  const { colors, typography } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => {
    const textScale = interpolate(
      scale.value,
      [0.95, 1],
      [0.98, 1]
    );
    return {
      transform: [{ scale: textScale }],
    };
  });

  return (
    <Animated.View
      style={[animatedStyle, style, fullWidth ? { alignSelf: 'stretch', width: '100%' } : undefined]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={title}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.button,
          {
            opacity: disabled ? 0.6 : pressed ? 0.9 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={disabled ? ([colors.outline, colors.outlineVariant] as const) : gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <Animated.View style={textAnimatedStyle}>
            <Text
              style={[
                styles.text,
                typography.labelLarge,
                { color: disabled ? colors.onSurfaceVariant : '#FFFFFF' },
              ]}
            >
              {loading ? 'Loading...' : title}
            </Text>
          </Animated.View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
