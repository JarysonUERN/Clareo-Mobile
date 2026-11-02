import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import Badge from './Badge';
import ProgressBar from './ProgressBar';
import { colors, cardShadow } from '../theme';
import type { Campanha } from '../types/models';
import { calcPercentual, formatBRLCompact } from '../services/formatters';
import { getDiasRestantes } from '../services/campanhas';

type CardCampanhaExplorarProps = {
  campanha: Campanha;
  onApoiar?: () => void;
  onPress?: () => void;
};

export default function CardCampanhaExplorar({ campanha, onApoiar, onPress }: CardCampanhaExplorarProps) {
  const percentual = calcPercentual(campanha.valorArrecadado, campanha.metaValor);
  const localizacao = [campanha.cidade, campanha.uf].filter(Boolean).join(', ');
  const dias = getDiasRestantes(campanha);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.9 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {campanha.imagemUri ? (
        <Image source={{ uri: campanha.imagemUri }} style={styles.banner} resizeMode="cover" />
      ) : (
        <View style={[styles.banner, styles.bannerFallback]}>
          <ImageIcon size={26} color={colors.navy} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {campanha.titulo}
        </Text>
        {localizacao ? <Text style={styles.location}>{localizacao}</Text> : null}

        <View style={styles.valuesRow}>
          <Text numberOfLines={1}>
            <Text style={styles.raised}>{formatBRLCompact(campanha.valorArrecadado)}</Text>
            <Text style={styles.goal}> de {formatBRLCompact(campanha.metaValor)}</Text>
          </Text>
          <Badge label={`${percentual}%`} variant="status" />
        </View>

        <ProgressBar percent={percentual} />

        <View style={styles.footer}>
          <Text style={styles.days}>{dias != null ? `Faltam ${dias} dias` : ''}</Text>
          <TouchableOpacity style={styles.apoiarButton} activeOpacity={0.85} onPress={onApoiar}>
            <Text style={styles.apoiarText}>Apoiar</Text>
          </TouchableOpacity>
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
  banner: {
    width: '100%',
    height: 70,
  },
  bannerFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 12,
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  location: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: -4,
  },
  valuesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  raised: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  goal: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  days: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  apoiarButton: {
    backgroundColor: colors.navy,
    borderRadius: 999,
    height: 26,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apoiarText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
