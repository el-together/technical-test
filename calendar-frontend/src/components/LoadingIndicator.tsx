import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Dimensions, DimensionValue } from 'react-native';

const { width } = Dimensions.get('window');

interface LoadingIndicatorProps {
  message?: string;
  size?: 'small' | 'large';
  overlay?: boolean;
  transparent?: boolean;
  color?: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  message = 'Loading...',
  size = 'large',
  overlay = false,
  transparent = false,
  color = '#007AFF',
}) => {
  const containerStyle = [
    overlay ? styles.overlayContainer : styles.inlineContainer,
    transparent && styles.transparentBackground,
  ];

  return (
    <View style={containerStyle}>
      <View style={styles.contentContainer}>
        <ActivityIndicator size={size} color={color} />
        {message && (
          <Text style={[styles.message, { color }]}>{message}</Text>
        )}
      </View>
    </View>
  );
};

export const SkeletonLoader: React.FC<{ 
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  marginBottom?: number;
}> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  marginBottom = 8,
}) => {
  return (
    <View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          marginBottom,
        },
      ]}
    />
  );
};

export const CalendarSkeleton: React.FC = () => {
  const renderSkeletonDay = (key: number) => (
    <View key={key} style={styles.skeletonDay}>
      <SkeletonLoader width={30} height={30} borderRadius={15} marginBottom={4} />
      <SkeletonLoader width={20} height={8} marginBottom={2} />
      <SkeletonLoader width={15} height={6} marginBottom={0} />
    </View>
  );

  const renderSkeletonWeek = (weekIndex: number) => (
    <View key={weekIndex} style={styles.skeletonWeek}>
      {Array.from({ length: 7 }, (_, dayIndex) => 
        renderSkeletonDay(weekIndex * 7 + dayIndex)
      )}
    </View>
  );

  return (
    <View style={styles.calendarSkeleton}>

      <View style={styles.skeletonHeader}>
        <SkeletonLoader width={120} height={24} marginBottom={8} />
        <View style={styles.skeletonNavigation}>
          <SkeletonLoader width={40} height={40} borderRadius={20} marginBottom={0} />
          <SkeletonLoader width={100} height={20} marginBottom={0} />
          <SkeletonLoader width={40} height={40} borderRadius={20} marginBottom={0} />
        </View>
      </View>


      <View style={styles.skeletonWeekDays}>
        {Array.from({ length: 7 }, (_, index) => (
          <SkeletonLoader key={index} width={30} height={16} marginBottom={0} />
        ))}
      </View>


      <View style={styles.skeletonGrid}>
        {Array.from({ length: 6 }, (_, weekIndex) => 
          renderSkeletonWeek(weekIndex)
        )}
      </View>
    </View>
  );
};


export const EventSkeleton: React.FC = () => (
  <View style={styles.eventSkeleton}>
    <View style={styles.eventSkeletonRow}>
      <SkeletonLoader width={12} height={12} borderRadius={6} marginBottom={0} />
      <SkeletonLoader width={80} height={16} marginBottom={0} />
    </View>
    <SkeletonLoader width={120} height={14} marginBottom={4} />
    <SkeletonLoader width={60} height={12} marginBottom={0} />
  </View>
);

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  inlineContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  transparentBackground: {
    backgroundColor: 'transparent',
  },
  contentContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  message: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
  skeleton: {
    backgroundColor: '#E1E9EE',
    opacity: 0.7,
  },
  calendarSkeleton: {
    padding: 15,
  },
  skeletonHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  skeletonNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  skeletonWeekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  skeletonGrid: {
    gap: 8,
  },
  skeletonWeek: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  skeletonDay: {
    width: width / 8,
    alignItems: 'center',
    padding: 4,
  },
  eventSkeleton: {
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  eventSkeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
});

import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export const useSkeletonAnimation = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    
    animation.start();
    
    return () => animation.stop();
  }, [opacity]);

  return { opacity };
};