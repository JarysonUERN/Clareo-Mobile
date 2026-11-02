import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

type ProgressBarProps = {
  percent: number;
  color?: string;
  trackColor?: string;
};

export default function ProgressBar({ percent, color, trackColor }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <View style={[styles.track, trackColor ? { backgroundColor: trackColor } : null]}>
      <View
        style={[styles.fill, { width: `${clamped}%` }, color ? { backgroundColor: color } : null]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  fill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.navy,
  },
});
