import React, { useCallback, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Menu, Search } from 'lucide-react-native';
import CardDestaque from '../components/CardDestaque';
import CardVaquinha from '../components/CardVaquinha';
import CardCampanhaLinha from '../components/CardCampanhaLinha';
import ChipFilterRow, { type ChipOption } from '../components/ChipFilterRow';
import FeedSectionHeader from '../components/FeedSectionHeader';
import EmptyState from '../components/EmptyState';
import { colors, exploreColors } from '../theme';
import type { Campanha, Usuario } from '../types/models';
import { getCampanhas, getUsuario } from '../services/storage';
import { sincronizarCampanhasDaApi } from '../services/campanhasApi';
import { calcPercentual } from '../services/formatters';
import { getLocalPerfil, isCampanhaLocal } from '../services/location';
import { useDrawer } from '../services/drawer';
import type { RootStackParamList } from '../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
/** ~52% da área útil: mostra ~1,5 card no carrossel */
const VAQUINHA_CARD_WIDTH = (SCREEN_WIDTH - 32) * 0.52;

const FILTROS_HOME: ChipOption[] = [
  { key: 'alta', label: 'Em alta' },
  { key: 'campanhas', label: 'Campanhas' },
  { key: 'vaquinhas', label: 'Vaquinhas' },
  { key: 'meta', label: 'Perto da meta' },
];

const byApoiadores = (a: Campanha, b: Campanha) => (b.qtdApoiadores ?? 0) - (a.qtdApoiadores ?? 0);
const byPercentual = (a: Campanha, b: Campanha) =>
  calcPercentual(b.valorArrecadado, b.metaValor) - calcPercentual(a.valorArrecadado, a.metaValor);

export default function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const insets = useSafeAreaInsets();
  const { abrir } = useDrawer();
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [filtro, setFiltro] = useState('alta');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getCampanhas(), getUsuario()]).then(([c, u]) => {
        if (!active) return;
        setCampanhas(c);
        setUsuario(u);
      });
      void sincronizarCampanhasDaApi().then((sincronizou) => {
        if (!active || !sincronizou) return;
        getCampanhas().then((atualizadas) => {
          if (active) setCampanhas(atualizadas);
        });
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const ativas = useMemo(() => campanhas.filter((c) => c.status !== 'encerrada'), [campanhas]);
  const destaque = ativas.find((c) => c.destaque);

  // Local do perfil (a edição salva "Cidade - UF" no campo cidade; o helper faz o parse)
  const local = useMemo(() => getLocalPerfil(usuario), [usuario]);

  const vaquinhas = useMemo(() => {
    const list = ativas.filter((c) => c.tipo === 'vaquinha');
    if (filtro === 'alta') return [...list].sort(byApoiadores);
    if (filtro === 'meta') return [...list].sort(byPercentual);
    // "Próximas": prioriza a cidade/UF do usuário quando o perfil tem localização
    if (local) {
      return [...list].sort(
        (a, b) => Number(isCampanhaLocal(b, local)) - Number(isCampanhaLocal(a, local)),
      );
    }
    return list;
  }, [ativas, filtro, local]);

  const campanhasSemana = useMemo(() => {
    const list = ativas.filter((c) => c.tipo !== 'vaquinha');
    if (filtro === 'alta') return [...list].sort(byApoiadores);
    if (filtro === 'meta') return [...list].sort(byPercentual);
    return list;
  }, [ativas, filtro]);

  const mostrarVaquinhas = filtro !== 'campanhas';
  const mostrarCampanhas = filtro !== 'vaquinhas';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.menuButton}
            activeOpacity={0.7}
            onPress={abrir}
            accessibilityLabel="Abrir menu"
            accessibilityRole="button"
          >
            <Menu size={22} color={colors.navy} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Início</Text>
            <Text style={styles.subtitle}>Campanhas e vaquinhas em destaque</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.searchButton}
          activeOpacity={0.75}
          onPress={() => navigation.navigate('Explorar')}
          accessibilityLabel="Buscar campanhas"
        >
          <Search size={13} color={colors.navy} style={styles.searchIcon} />
          <Text style={styles.searchButtonText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {destaque ? (
          <CardDestaque
            campanha={destaque}
            onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: destaque.id })}
            onApoiar={() => navigation.navigate('CampanhaDetalhe', { campanhaId: destaque.id })}
          />
        ) : null}

        <ChipFilterRow options={FILTROS_HOME} value={filtro} onChange={setFiltro} />

        {mostrarVaquinhas ? (
          <View style={styles.section}>
            <FeedSectionHeader
              title="Vaquinhas próximas"
              linkLabel="Ver todas"
              onLinkPress={() =>
                navigation.navigate('ListaCampanhas', { titulo: 'Vaquinhas', tipo: 'vaquinha' })
              }
            />
            {vaquinhas.length === 0 ? (
              <EmptyState message="Nenhuma vaquinha encontrada" />
            ) : (
              <FlatList
                horizontal
                data={vaquinhas}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <CardVaquinha
                    campanha={item}
                    width={VAQUINHA_CARD_WIDTH}
                    onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: item.id })}
                  />
                )}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
              />
            )}
          </View>
        ) : null}

        {mostrarCampanhas ? (
          <View style={styles.section}>
            <FeedSectionHeader
              title="Campanhas da semana"
              linkLabel="Explorar"
              onLinkPress={() => navigation.navigate('Explorar')}
            />
            {campanhasSemana.length === 0 ? (
              <EmptyState message="Nenhuma campanha encontrada" />
            ) : (
              campanhasSemana.map((c) => (
                <CardCampanhaLinha
                  key={c.id}
                  campanha={c}
                  onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: c.id })}
                />
              ))
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: exploreColors.homeBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    height: 30,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.navy,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 16,
  },
  section: {
    gap: 10,
  },
  carousel: {
    gap: 10,
  },
});
