import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export type BadgeVariant = 'doador' | 'instituicao' | 'beneficiario' | 'status';

type BadgeProps = {
  label: string;
  variant: BadgeVariant;
};

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string }> = {
  doador: { bg: colors.badgeDoadorBg, text: colors.badgeDoadorText },
  instituicao: { bg: colors.badgeInstituicaoBg, text: colors.badgeInstituicaoText },
  beneficiario: { bg: colors.badgeBeneficiarioBg, text: colors.badgeBeneficiarioText },
  status: { bg: colors.badgeStatusBg, text: colors.badgeStatusText },
};

export default function Badge({ label, variant }: BadgeProps) {
  const { bg, text } = VARIANT_STYLES[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});
