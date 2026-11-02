import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import Badge from './Badge';
import { colors, radius, cardShadow } from '../theme';
import { formatCurrencyBRL, formatDateBR } from '../services/formatters';

type DonationCardProps = {
  titulo: string;
  /** ISO 8601 */
  data: string;
  valor: number;
  imagem?: string | null;
  statusLabel: string;
  onPress?: () => void;
};

export default function DonationCard({
  titulo,
  data,
  valor,
  imagem,
  statusLabel,
  onPress,
}: DonationCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.85 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {imagem ? (
        <Image source={{ uri: imagem }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbFallback]}>
          <ImageIcon size={28} color={colors.navy} />
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {titulo}
        </Text>
        <Text style={styles.subtitle}>
          {formatDateBR(data)} • {formatCurrencyBRL(valor)}
        </Text>
      </View>
      <View style={styles.badge}>
        <Badge label={statusLabel} variant="status" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 12,
    ...cardShadow,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: radius.input,
    marginRight: 12,
  },
  thumbFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
    paddingRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
});
