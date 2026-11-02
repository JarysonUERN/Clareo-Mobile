import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { categoryColors, colors } from '../theme';
import type { CategoriaCampanha } from '../types/models';

const CATEGORIAS: CategoriaCampanha[] = ['VAQUINHA', 'TIME', 'URGENTE', 'COMUNIDADE'];

type CategoryPickerProps = {
  value: CategoriaCampanha | null;
  onChange: (categoria: CategoriaCampanha) => void;
  error?: string;
};

export default function CategoryPicker({ value, onChange, error }: CategoryPickerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        {CATEGORIAS.map((categoria) => {
          const palette = categoryColors[categoria];
          const active = value === categoria;
          return (
            <TouchableOpacity
              key={categoria}
              activeOpacity={0.8}
              onPress={() => onChange(categoria)}
              style={[styles.chip, { backgroundColor: active ? palette.chipText : palette.chipBg }]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, { color: active ? '#FFFFFF' : palette.chipText }]}>
                {categoria}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  error: {
    fontSize: 11,
    color: colors.danger,
  },
});
