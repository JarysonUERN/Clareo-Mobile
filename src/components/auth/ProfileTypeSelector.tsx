import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { authColors } from '../../theme';
import type { TipoUsuario } from '../../types/models';

type ProfileTypeSelectorProps = {
  value: TipoUsuario;
  onChange: (tipo: TipoUsuario) => void;
};

const OPTIONS: { key: TipoUsuario; label: string }[] = [
  { key: 'doador', label: 'Doador' },
  { key: 'institucional', label: 'Institucional' },
];

export default function ProfileTypeSelector({ value, onChange }: ProfileTypeSelectorProps) {
  return (
    <View style={styles.container}>
      {OPTIONS.map((option) => {
        const active = value === option.key;
        return (
          <TouchableOpacity
            key={option.key}
            style={[styles.option, active && styles.optionActive]}
            activeOpacity={0.8}
            onPress={() => onChange(option.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active ? styles.labelActive : styles.labelInactive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '85%',
    height: 26,
    borderRadius: 13,
    alignSelf: 'center',
    backgroundColor: authColors.inputBg,
    borderWidth: 1,
    borderColor: authColors.selectorBorder,
    overflow: 'hidden',
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  optionActive: {
    backgroundColor: authColors.buttonBlue,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
  labelActive: {
    color: '#FFFFFF',
  },
  labelInactive: {
    color: authColors.titleBlue,
  },
});
