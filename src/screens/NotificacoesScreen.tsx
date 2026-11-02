import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Bell, Heart, HeartHandshake, Megaphone, ShieldCheck } from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import { colors, radius, cardShadow } from '../theme';
import type { IconeNotificacao, Notificacao } from '../types/models';
import { getNotificacoes, marcarTodasComoLidas } from '../services/notificacoes';

/**
 * Central de notificações. Adaptado da NotificationsScreen da v1
 * (autoria: GabrielHR0).
 */

const ICONES: Record<IconeNotificacao, typeof Heart> = {
  doacao: Heart,
  marco: Megaphone,
  transparencia: ShieldCheck,
  apoio: HeartHandshake,
};

export default function NotificacoesScreen() {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const lista = await getNotificacoes();
        if (active) setNotificacoes(lista);
        // ao abrir a central, tudo é marcado como lido (badge do sino zera)
        await marcarTodasComoLidas();
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <ScreenScaffold bottomNavActive="home">
      <BackTitle title="Notificações" />
      {notificacoes.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={Bell} message="Nenhuma notificação por aqui" />
        </View>
      ) : (
        notificacoes.map((notificacao) => {
          const Icone = ICONES[notificacao.icone] ?? Bell;
          return (
            <View
              key={notificacao.id}
              style={[styles.card, !notificacao.lida && styles.cardNaoLida]}
            >
              <View
                style={[styles.iconeWrap, !notificacao.lida && styles.iconeWrapNaoLida]}
              >
                <Icone size={20} color={colors.navy} />
              </View>
              <View style={styles.textos}>
                <View style={styles.tituloRow}>
                  <Text style={styles.titulo} numberOfLines={1}>
                    {notificacao.titulo}
                  </Text>
                  {!notificacao.lida ? <Badge label="Nova" variant="doador" /> : null}
                </View>
                <Text style={styles.descricao}>{notificacao.descricao}</Text>
                <Text style={styles.tempo}>{notificacao.tempo}</Text>
              </View>
            </View>
          );
        })
      )}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    ...cardShadow,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 12,
    ...cardShadow,
  },
  cardNaoLida: {
    borderWidth: 1,
    borderColor: colors.badgeDoadorBg,
  },
  iconeWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconeWrapNaoLida: {
    backgroundColor: colors.badgeDoadorBg,
  },
  textos: {
    flex: 1,
    gap: 4,
  },
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titulo: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  descricao: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  tempo: {
    fontSize: 11,
    color: colors.placeholder,
  },
});
