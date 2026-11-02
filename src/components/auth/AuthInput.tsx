import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import { authColors } from '../../theme';

type AuthInputProps = {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  icon: LucideIcon;
  isPassword?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  error?: string;
};

export default function AuthInput({
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  isPassword = false,
  keyboardType,
  autoCapitalize = 'none',
  maxLength,
  error,
}: AuthInputProps) {
  const [hidden, setHidden] = useState(isPassword);
  const EyeIcon = hidden ? EyeOff : Eye;

  return (
    <View style={styles.wrapper}>
      <View style={styles.inputRow}>
        <Icon size={14} color={authColors.inputText} style={styles.icon} />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={authColors.inputText}
          secureTextEntry={isPassword && hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
        />
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityLabel={hidden ? 'Mostrar senha' : 'Ocultar senha'}
          >
            <EyeIcon size={14} color={authColors.inputText} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '85%',
    alignSelf: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 34,
    borderRadius: 17,
    backgroundColor: authColors.inputBg,
    paddingHorizontal: 14,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 12,
    color: authColors.inputText,
    padding: 0,
  },
  error: {
    fontSize: 10,
    color: authColors.error,
    marginTop: 4,
    marginLeft: 14,
  },
});
