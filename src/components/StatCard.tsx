import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, radius, cardShadow } from '../theme';

type StatCardProps = {
  icon: LucideIcon;
  value: string;
  label: string;
};

export default function StatCard({ icon: Icon, value, label }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Icon size={20} color={colors.navy} />
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 4,
    ...cardShadow,
  },
  value: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    color: colors.textSecondary,
  },
});
