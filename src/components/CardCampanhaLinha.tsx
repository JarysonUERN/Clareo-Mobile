import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import CategoryChip from './CategoryChip';
import ProgressBar from './ProgressBar';
import { colors, categoryColors, categoryFallback, cardShadow } from '../theme';
import type { Campanha } from '../types/models';
import { calcPercentual, formatBRLCompact } from '../services/formatters';
import { getDiasRestantes } from '../services/campanhas';

type CardCampanhaLinhaProps = {
  campanha: Campanha;
  onPress?: () => void;
};

export default function CardCampanhaLinha({ campanha, onPress }: CardCampanhaLinhaProps) {
  const percentual = calcPercentual(campanha.valorArrecadado, campanha.metaValor);
  const barColor = campanha.categoria ? categoryColors[campanha.categoria].bar : categoryFallback.bar;
  const dias = getDiasRestantes(campanha);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {campanha.imagemUri ? (
        <Image source={{ uri: campanha.imagemUri }} style={styles.thumb} resizeMode="cover" />
      ) : (
        <View style={[styles.thumb, styles.thumbFallback]}>
          <ImageIcon size={22} color={colors.navy} />
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.topRow}>
          <CategoryChip categoria={campanha.categoria} />
          {dias != null ? <Text style={styles.days}>{dias} dias</Text> : null}
        </View>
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
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 8,
    ...cardShadow,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  thumbFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    marginLeft: 10,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  days: {
    fontSize: 9,
    color: colors.textSecondary,
  },
  title: {
    fontSize: 13,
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
