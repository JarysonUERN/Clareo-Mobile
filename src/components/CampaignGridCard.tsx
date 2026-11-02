import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import Badge from './Badge';
import ProgressBar from './ProgressBar';
import { colors, radius, cardShadow } from '../theme';
import { calcPercentual, formatCurrencyBRL } from '../services/formatters';

type CampaignGridCardProps = {
  titulo: string;
  valorArrecadado: number;
  metaValor: number;
  imagem?: string | null;
  onPress?: () => void;
};

export default function CampaignGridCard({
  titulo,
  valorArrecadado,
  metaValor,
  imagem,
  onPress,
}: CampaignGridCardProps) {
  const percentual = calcPercentual(valorArrecadado, metaValor);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.8 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {imagem ? (
        <Image source={{ uri: imagem }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imageFallback]}>
          <ImageIcon size={30} color={colors.navy} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {titulo}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          <Text style={styles.raised}>{formatCurrencyBRL(valorArrecadado)}</Text>
          <Text style={styles.goal}> de {formatCurrencyBRL(metaValor)}</Text>
        </Text>
        <View style={styles.progressRow}>
          <View style={styles.progress}>
            <ProgressBar percent={percentual} />
          </View>
          <Badge label={`${percentual}%`} variant="status" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    overflow: 'hidden',
    ...cardShadow,
  },
  image: {
    width: '100%',
    height: 100,
  },
  imageFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 10,
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  raised: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  goal: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progress: {
    flex: 1,
  },
});
