import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Heart } from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import CardCampanhaLinha from '../components/CardCampanhaLinha';
import EmptyState from '../components/EmptyState';
import { colors, radius, cardShadow } from '../theme';
import type { Campanha } from '../types/models';
import { getCampanhas } from '../services/storage';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ListaCampanhas'>;

export default function ListaCampanhasScreen({ route, navigation }: Props) {
  const { titulo, tipo, instituicaoId, usuarioId } = route.params;
  const [campanhas, setCampanhas] = useState<Campanha[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getCampanhas().then((list) => {
        if (!active) return;
        setCampanhas(
          list.filter(
            (c) =>
              c.status !== 'encerrada' &&
              (tipo ? c.tipo === tipo : true) &&
              (instituicaoId ? c.instituicaoId === instituicaoId : true) &&
              (usuarioId ? c.usuarioId === usuarioId : true),
          ),
        );
      });
      return () => {
        active = false;
      };
    }, [tipo, instituicaoId, usuarioId]),
  );

  return (
    <ScreenScaffold bottomNavActive={instituicaoId || usuarioId ? 'perfil' : 'home'}>
      <BackTitle title={titulo} />
      {campanhas === null ? null : campanhas.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={Heart} message="Nenhuma campanha encontrada" />
        </View>
      ) : (
        campanhas.map((c) => (
          <CardCampanhaLinha
            key={c.id}
            campanha={c}
            onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: c.id })}
          />
        ))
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
});
