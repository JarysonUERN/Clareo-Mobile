import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProgressBar from './ProgressBar';
import { colors } from '../theme';
import type { Campanha } from '../types/models';
import { getCriador } from '../services/campanhas';
import { calcPercentual, formatBRLCompact } from '../services/formatters';

type CardDestaqueProps = {
  campanha: Campanha;
  onApoiar?: () => void;
  onPress?: () => void;
};

export default function CardDestaque({ campanha, onApoiar, onPress }: CardDestaqueProps) {
  const percentual = calcPercentual(campanha.valorArrecadado, campanha.metaValor);
  const instituicao = getCriador(campanha);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={onPress ? 0.9 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>EM DESTAQUE</Text>
        </View>
        <Text style={styles.percent}>{percentual}% financiado</Text>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {campanha.titulo}
      </Text>
      {campanha.descricaoCurta ? (
        <Text style={styles.description} numberOfLines={2}>
          {campanha.descricaoCurta}
        </Text>
      ) : null}

      <View style={styles.progress}>
        <ProgressBar
          percent={percentual}
          color="#FFFFFF"
          trackColor="rgba(255, 255, 255, 0.25)"
        />
      </View>

      <View style={styles.valuesRow}>
        <Text style={styles.raised}>{formatBRLCompact(campanha.valorArrecadado)} arrecadados</Text>
        <Text style={styles.goal}>Meta {formatBRLCompact(campanha.metaValor)}</Text>
      </View>

      <View style={styles.footer}>
        {instituicao ? (
          <>
            {instituicao.logoUri ? (
              <Image source={{ uri: instituicao.logoUri }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarText}>{instituicao.sigla}</Text>
              </View>
            )}
            <View style={styles.footerInfo}>
              <Text style={styles.instituicaoNome} numberOfLines={1}>
                {instituicao.nome}
              </Text>
              <Text style={styles.apoiadores}>{instituicao.apoiadores} apoiadores</Text>
            </View>
          </>
        ) : (
          <View style={styles.footerInfo} />
        )}
        <TouchableOpacity style={styles.apoiarButton} activeOpacity={0.85} onPress={onApoiar}>
          <Text style={styles.apoiarText}>Apoiar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navy,
    borderRadius: 16,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#FFFFFF',
  },
  percent: {
    fontSize: 10,
    color: '#FFFFFF',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 10,
  },
  description: {
    fontSize: 10,
    lineHeight: 15,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  progress: {
    marginTop: 12,
  },
  valuesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  raised: {
    fontSize: 9,
    color: '#FFFFFF',
  },
  goal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  avatarFallback: {
    backgroundColor: '#9DB8D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.navy,
  },
  footerInfo: {
    flex: 1,
    marginLeft: 8,
  },
  instituicaoNome: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  apoiadores: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  apoiarButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    height: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apoiarText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
  },
});
