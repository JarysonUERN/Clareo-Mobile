import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, typography } from '../theme';

type SectionHeaderProps = {
  title: string;
  linkLabel?: string;
  onLinkPress?: () => void;
};

export default function SectionHeader({ title, linkLabel, onLinkPress }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {linkLabel ? (
        <TouchableOpacity onPress={onLinkPress} activeOpacity={0.7}>
          <Text style={styles.link}>{linkLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  title: {
    ...typography.sectionTitle,
  },
  link: {
    fontSize: 14,
    color: colors.link,
    textDecorationLine: 'underline',
  },
});
