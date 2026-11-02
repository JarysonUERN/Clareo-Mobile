import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { authColors } from '../../theme';

type TermsCheckboxProps = {
  checked: boolean;
  onToggle: () => void;
  onOpenTerms: () => void;
};

export default function TermsCheckbox({ checked, onToggle, onOpenTerms }: TermsCheckboxProps) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.box, checked && styles.boxChecked]}
        activeOpacity={0.8}
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="Aceitar termos de uso e política de privacidade"
      >
        {checked ? <Check size={9} color="#FFFFFF" strokeWidth={3.5} /> : null}
      </TouchableOpacity>
      <Text style={styles.text}>
        Ao informar meus dados, eu concordo com a{' '}
        <Text style={styles.link} onPress={onOpenTerms}>
          política de privacidade
        </Text>{' '}
        e com os{' '}
        <Text style={styles.link} onPress={onOpenTerms}>
          termos de uso
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '85%',
    alignSelf: 'center',
    gap: 8,
  },
  box: {
    width: 12,
    height: 12,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: authColors.buttonBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxChecked: {
    backgroundColor: authColors.buttonBlue,
  },
  text: {
    flex: 1,
    fontSize: 9,
    lineHeight: 13,
    color: authColors.inputText,
  },
  link: {
    color: authColors.titleBlue,
    textDecorationLine: 'underline',
  },
});
