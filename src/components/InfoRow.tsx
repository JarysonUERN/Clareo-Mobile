import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../theme';

type InfoRowProps = {
  icon: LucideIcon;
  text: string;
};

export default function InfoRow({ icon: Icon, text }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Icon size={18} color={colors.navy} style={styles.icon} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 12,
  },
  text: {
    flex: 1,
    fontSize: 14,
    color: colors.navy,
  },
});
