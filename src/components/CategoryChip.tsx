import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { categoryColors, categoryFallback } from '../theme';
import type { CategoriaCampanha } from '../types/models';

type CategoryChipProps = {
  categoria?: CategoriaCampanha;
};

export default function CategoryChip({ categoria }: CategoryChipProps) {
  const palette = categoria ? categoryColors[categoria] : categoryFallback;
  if (!categoria) return null;

  return (
    <View style={[styles.chip, { backgroundColor: palette.chipBg }]}>
      <Text style={[styles.text, { color: palette.chipText }]}>{categoria}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  text: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
