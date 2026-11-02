import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import { colors, typography } from '../theme';

type BackTitleProps = {
  title: string;
  right?: React.ReactNode;
};

export default function BackTitle({ title, right }: BackTitleProps) {
  const navigation = useNavigation();

  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        hitSlop={10}
        accessibilityLabel="Voltar"
        accessibilityRole="button"
      >
        <ArrowLeft size={26} color={colors.navy} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
    marginBottom: 4,
  },
  title: {
    ...typography.screenTitle,
    flexShrink: 1,
  },
});
