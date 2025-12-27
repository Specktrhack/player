import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius, opacity },
        style,
      ]}
    />
  );
}

export function ChannelSkeleton() {
  return (
    <View style={styles.channelSkeleton}>
      <Skeleton width={40} height={40} borderRadius={8} />
      <View style={styles.channelSkeletonContent}>
        <Skeleton width="70%" height={14} />
        <Skeleton width="40%" height={10} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function CardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      <Skeleton width={40} height={40} borderRadius={10} />
      <View style={{ marginTop: 12 }}>
        <Skeleton width="60%" height={16} />
        <Skeleton width="40%" height={12} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

export function DashboardSkeleton() {
  return (
    <View style={styles.dashboardSkeleton}>
      {/* Header skeleton */}
      <View style={styles.headerSkeleton}>
        <Skeleton width={40} height={40} borderRadius={20} />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Skeleton width={80} height={12} />
          <Skeleton width={120} height={16} style={{ marginTop: 4 }} />
        </View>
      </View>

      {/* Search skeleton */}
      <Skeleton width="100%" height={48} borderRadius={12} style={{ marginTop: 16 }} />

      {/* Subscription card skeleton */}
      <Skeleton width="100%" height={70} borderRadius={14} style={{ marginTop: 16 }} />

      {/* Section title */}
      <Skeleton width={100} height={18} style={{ marginTop: 20 }} />

      {/* Cards grid skeleton */}
      <View style={styles.cardsGridSkeleton}>
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </View>
    </View>
  );
}

export function PlayerSkeleton() {
  return (
    <View style={styles.playerSkeleton}>
      {/* Video area skeleton */}
      <Skeleton width="100%" height={220} borderRadius={12} />

      {/* EPG bar skeleton */}
      <View style={styles.epgSkeleton}>
        <Skeleton width={150} height={12} />
        <Skeleton width={150} height={12} />
      </View>

      {/* Category selector skeleton */}
      <Skeleton width="100%" height={48} borderRadius={12} style={{ marginTop: 8 }} />

      {/* Channel list skeleton */}
      <View style={{ marginTop: 12 }}>
        <ChannelSkeleton />
        <ChannelSkeleton />
        <ChannelSkeleton />
        <ChannelSkeleton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#1a1b2e',
  },
  channelSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 10,
  },
  channelSkeletonContent: {
    flex: 1,
    marginLeft: 12,
  },
  cardSkeleton: {
    width: '48%',
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  dashboardSkeleton: {
    flex: 1,
    padding: 16,
  },
  headerSkeleton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardsGridSkeleton: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  playerSkeleton: {
    padding: 12,
  },
  epgSkeleton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});
