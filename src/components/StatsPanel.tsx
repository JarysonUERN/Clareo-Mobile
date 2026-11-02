import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, cardShadow } from '../theme';

export type StatsPanelItem = {
  icon: React.ReactNode;
  value: string;
  label: string;
};

type StatsPanelProps = {
  items: StatsPanelItem[];
};

export default function StatsPanel({ items }: StatsPanelProps) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <View key={`${item.label}-${index}`} style={[styles.column, index > 0 && styles.divider]}>
          {item.icon}
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {item.value}
          </Text>
          <Text style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    paddingVertical: 16,
    ...cardShadow,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  divider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.highlight,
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
