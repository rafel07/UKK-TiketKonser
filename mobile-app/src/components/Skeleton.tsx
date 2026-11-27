import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, RADIUS } from '../theme/tokens';
import { getReduceMotionEnabled } from '../theme/motion';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = RADIUS.md,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let mounted = true;
    getReduceMotionEnabled().then((reduced) => {
      if (!mounted || reduced) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.9, duration: 750, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.45, duration: 750, useNativeDriver: true }),
        ])
      );
      loop.start();
    });
    return () => {
      mounted = false;
      loop?.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: COLORS.borderLight,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const ConcertCardSkeleton: React.FC = () => (
  <View style={styles.card}>
    <Skeleton height={180} borderRadius={0} />
    <View style={styles.body}>
      <Skeleton width="45%" height={12} />
      <Skeleton width="85%" height={18} />
      <Skeleton width="65%" height={12} />
      <View style={styles.row}>
        <Skeleton width="40%" height={20} />
        <Skeleton width={96} height={44} borderRadius={RADIUS.lg} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    marginBottom: 16,
  },
  body: {
    padding: 16,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
});
