import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors, radius, typography } from '../theme';

type FormFieldProps = {
  label: string;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  icon?: LucideIcon;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  maxLength?: number;
  editable?: boolean;
  rightAccessory?: React.ReactNode;
  onPress?: () => void;
  footer?: string;
  error?: string;
};

export default function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  keyboardType,
  autoCapitalize,
  multiline = false,
  maxLength,
  editable = true,
  rightAccessory,
  onPress,
  footer,
  error,
}: FormFieldProps) {
  const showPlaceholder = !value;

  const inner = (
    <>
      {Icon ? <Icon size={20} color={colors.navy} style={styles.icon} /> : null}
      {onPress ? (
        <Text
          style={[
            styles.input,
            styles.pickerText,
            showPlaceholder && styles.placeholderText,
          ]}
          numberOfLines={1}
        >
          {showPlaceholder ? placeholder : value}
        </Text>
      ) : (
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          maxLength={maxLength}
          editable={editable && !onPress}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      )}
      {rightAccessory}
    </>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View>
        {onPress ? (
          <TouchableOpacity
            style={[styles.inputWrapper, multiline && styles.multilineWrapper]}
            activeOpacity={0.7}
            onPress={onPress}
          >
            {inner}
          </TouchableOpacity>
        ) : (
          <View style={[styles.inputWrapper, multiline && styles.multilineWrapper]}>
            {inner}
          </View>
        )}
        {footer ? (
          <Text style={[styles.footer, multiline && styles.footerOverlay]}>{footer}</Text>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    ...typography.label,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  multilineWrapper: {
    minHeight: 96,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    ...typography.input,
    padding: 0,
    minHeight: 42,
  },
  multilineInput: {
    minHeight: 76,
  },
  pickerText: {
    textAlignVertical: 'center',
  },
  placeholderText: {
    color: colors.placeholder,
  },
  footer: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  footerOverlay: {
    position: 'absolute',
    right: 12,
    bottom: 8,
    marginTop: 0,
  },
  errorText: {
    fontSize: 11,
    color: colors.danger,
  },
});
