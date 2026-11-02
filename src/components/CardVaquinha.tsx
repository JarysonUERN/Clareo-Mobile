import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import CategoryChip from './CategoryChip';
import ProgressBar from './ProgressBar';
import { colors, categoryColors, categoryFallback, cardShadow } from '../theme';
import type { Campanha } from '../types/models';
import { calcPercentual, formatBRLCompact } from '../services/formatters';

type CardVaquinhaProps = {
  campanha: Campanha;
  width: number;
  onPress?: () => void;
};

export default function CardVaquinha({ campanha, width, onPress }: CardVaquinhaProps) {
  const percentual = calcPercentual(campanha.valorArrecadado, campanha.metaValor);
  const barColor = campanha.categoria ? categoryColors[campanha.categoria].bar : categoryFallback.bar;

  return (
    <TouchableOpacity
      style={[styles.card, { width }]}
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {campanha.imagemUri ? (
        <Image source={{ uri: campanha.imagemUri }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imageFallback]}>
          <ImageIcon size={24} color={colors.navy} />
        </View>
      )}
      <View style={styles.body}>
        <CategoryChip categoria={campanha.categoria} />
        <Text style={styles.title} numberOfLines={1}>
          {campanha.titulo}
        </Text>
        {campanha.descricaoCurta ? (
          <Text style={styles.description} numberOfLines={2}>
            {campanha.descricaoCurta}
          </Text>
        ) : null}
        <ProgressBar percent={percentual} color={barColor} />
        <View style={styles.valuesRow}>
          <Text style={styles.raised}>{formatBRLCompact(campanha.valorArrecadado)}</Text>
          <Text style={styles.goal}>Meta {formatBRLCompact(campanha.metaValor)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    ...cardShadow,
  },
  image: {
    width: '100%',
    height: 72,
  },
  imageFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 10,
    gap: 6,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  description: {
    fontSize: 9,
    lineHeight: 13,
    color: colors.textSecondary,
  },
  valuesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  raised: {
    fontSize: 9,
    color: colors.textSecondary,
  },
  goal: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.navy,
  },
});
