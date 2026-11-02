import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, exploreColors } from '../theme';

export type ChipOption = {
  key: string;
  label: string;
  disabled?: boolean;
};

type ChipFilterRowProps = {
  options: ChipOption[];
  value: string;
  onChange: (key: string) => void;
};

export default function ChipFilterRow({ options, value, onChange }: ChipFilterRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {options.map((option) => {
        const active = option.key === value;
        return (
          <TouchableOpacity
            key={option.key}
            style={[styles.chip, active && styles.chipActive, option.disabled && styles.chipDisabled]}
            activeOpacity={0.8}
            onPress={() => onChange(option.key)}
            disabled={option.disabled}
            accessibilityRole="button"
            accessibilityState={{ selected: active, disabled: option.disabled }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 8,
  },
  chip: {
    backgroundColor: exploreColors.chipBg,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: colors.navy,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: exploreColors.chipText,
  },
  labelActive: {
    color: '#FFFFFF',
  },
});
