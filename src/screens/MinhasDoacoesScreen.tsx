import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Heart } from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import DonationCard from '../components/DonationCard';
import EmptyState from '../components/EmptyState';
import { colors, radius, cardShadow } from '../theme';
import type { Campanha, Doacao, StatusDoacao } from '../types/models';
import { getCampanhas, getDoacoes } from '../services/storage';
import type { RootStackParamList } from '../navigation/types';

const STATUS_LABELS: Record<StatusDoacao, string> = {
  concluida: 'Concluída',
  pendente: 'Pendente',
  cancelada: 'Cancelada',
};

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function MinhasDoacoesScreen() {
  const navigation = useNavigation<Navigation>();
  const [doacoes, setDoacoes] = useState<Doacao[] | null>(null);
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getDoacoes(), getCampanhas()]).then(([d, c]) => {
        if (!active) return;
        setDoacoes(d);
        setCampanhas(c);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const doacoesOrdenadas = [...(doacoes ?? [])].sort(
    (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime(),
  );
  const campanhaPorId = (id: string) => campanhas.find((c) => c.id === id);

  return (
    <ScreenScaffold bottomNavActive="perfil">
      <BackTitle title="Minhas doações" />
      {doacoes === null ? null : doacoesOrdenadas.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={Heart} message="Você ainda não fez doações" />
        </View>
      ) : (
        doacoesOrdenadas.map((doacao) => {
          const campanha = campanhaPorId(doacao.campanhaId);
          return (
            <DonationCard
              key={doacao.id}
              titulo={campanha?.titulo || 'Campanha'}
              data={doacao.data}
              valor={doacao.valor}
              imagem={campanha?.imagemUri}
              statusLabel={STATUS_LABELS[doacao.status] ?? doacao.status}
              onPress={
                campanha
                  ? () => navigation.navigate('CampanhaDetalhe', { campanhaId: campanha.id })
                  : undefined
              }
            />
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
});
