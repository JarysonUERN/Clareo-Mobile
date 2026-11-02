import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { authColors, authTypography } from '../../theme';

type AuthButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
};

export default function AuthButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
}: AuthButtonProps) {
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity
      style={[styles.button, isSecondary ? styles.secondary : styles.primary, disabled && styles.disabled]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled}
    >
      {isSecondary ? (
        <ArrowLeft size={14} color={authColors.titleBlue} style={styles.backIcon} />
      ) : null}
      <Text style={[styles.text, isSecondary ? styles.textSecondary : styles.textPrimary]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '70%',
    height: 38,
    borderRadius: 19,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: authColors.buttonBlue,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: authColors.buttonBlue,
  },
  disabled: {
    opacity: 0.5,
  },
  backIcon: {
    marginRight: 6,
  },
  text: {
    ...authTypography.button,
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textSecondary: {
    color: authColors.titleBlue,
    textDecorationLine: 'underline',
  },
});
