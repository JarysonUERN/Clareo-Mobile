import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, radius } from '../theme';

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  icon?: LucideIcon;
  variant?: 'primary' | 'dangerOutline';
  disabled?: boolean;
};

export default function PrimaryButton({
  title,
  onPress,
  icon: Icon,
  variant = 'primary',
  disabled = false,
}: PrimaryButtonProps) {
  const isDanger = variant === 'dangerOutline';
  const contentColor = isDanger ? colors.danger : colors.white;

  return (
    <TouchableOpacity
      style={[styles.button, isDanger ? styles.danger : styles.primary, disabled && styles.disabled]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
    >
      {Icon ? <Icon size={18} color={contentColor} style={styles.icon} /> : null}
      <Text style={[styles.text, { color: contentColor }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.input,
  },
  primary: {
    height: 48,
    backgroundColor: colors.navy,
  },
  danger: {
    height: 56,
    backgroundColor: colors.dangerBg,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  disabled: {
    opacity: 0.6,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
});
