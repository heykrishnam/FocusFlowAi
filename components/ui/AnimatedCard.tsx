import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Card, CardProps } from 'react-native-paper';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { useTheme } from '../../providers/ThemeProvider';

interface AnimatedCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  delay?: number;
  scale?: number;
  elevation?: number;
  style?: any;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  onPress,
  delay = 0,
  scale = 1,
  elevation = 2,
  style,
  ...props
}) => {
  const { colors } = useTheme();
  const translateY = useSharedValue(50);
  const opacity = useSharedValue(0);
  const scaleValue = useSharedValue(0.8);

  useEffect(() => {
    const timer = setTimeout(() => {
      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
      opacity.value = withTiming(1, { duration: 300 });
      scaleValue.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, translateY, opacity, scaleValue]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateY: translateY.value },
        { scale: scaleValue.value * scale },
      ],
      opacity: opacity.value,
    };
  });

  const pressableStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
    };
  });

  if (onPress) {
    return (
      <Pressable onPress={onPress}>
        <Animated.View style={[animatedStyle, style]}>
          <Card
            style={[
              styles.card,
              { elevation },
              { backgroundColor: colors.surface },
            ]}
          >
            {children}
          </Card>
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Card
        style={[
          styles.card,
          { elevation },
          { backgroundColor: colors.surface },
        ]}
      >
        {children}
      </Card>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginVertical: 4,
  },
});
