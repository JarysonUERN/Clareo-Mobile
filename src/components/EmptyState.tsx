import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../theme';

type EmptyStateProps = {
  message: string;
  icon?: LucideIcon;
};

export default function EmptyState({ message, icon: Icon }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {Icon ? <Icon size={36} color={colors.placeholder} style={styles.icon} /> : null}
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  icon: {
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
