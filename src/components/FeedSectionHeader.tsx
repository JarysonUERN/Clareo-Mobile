import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme';

type FeedSectionHeaderProps = {
  title: string;
  linkLabel?: string;
  onLinkPress?: () => void;
};

export default function FeedSectionHeader({ title, linkLabel, onLinkPress }: FeedSectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {linkLabel ? (
        <TouchableOpacity onPress={onLinkPress} activeOpacity={0.7} hitSlop={8}>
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
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  link: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
  },
});
