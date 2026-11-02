import React, { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Check,
  Heart,
  HeartHandshake,
  Image as ImageIcon,
  MapPin,
} from 'lucide-react-native';
import CategoryChip from '../components/CategoryChip';
import Badge from '../components/Badge';
import ProgressBar from '../components/ProgressBar';
import PrimaryButton from '../components/PrimaryButton';
import EmptyState from '../components/EmptyState';
import { BottomNavBarStandalone } from '../components/BottomNavBar';
import { colors, radius, cardShadow, typography } from '../theme';
import type { Campanha } from '../types/models';
import { getCampanhaById, getCriador, getDiasRestantes } from '../services/campanhas';
import { calcPercentual, formatBRLCompact } from '../services/formatters';
import { showComingSoon } from '../services/feedback';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CampanhaDetalhe'>;

const DESCRICAO_TRUNCATE_LENGTH = 300;

export default function CampanhaDetalheScreen({ route, navigation }: Props) {
  const { campanhaId } = route.params;
  const insets = useSafeAreaInsets();
  const [campanha, setCampanha] = useState<Campanha | null | undefined>(undefined);
  const [sobreExpandido, setSobreExpandido] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getCampanhaById(campanhaId).then((c) => {
        if (active) setCampanha(c);
      });
      return () => {
        active = false;
      };
    }, [campanhaId]),
  );

  if (campanha === undefined) {
    return <View style={styles.container} />;
  }

  if (campanha === null) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={styles.backButtonOnLight}
            hitSlop={10}
            activeOpacity={0.75}
            accessibilityLabel="Voltar"
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={20} color={colors.navy} />
          </TouchableOpacity>
        </View>
        <EmptyState icon={Heart} message="Campanha não encontrada." />
        <BottomNavBarStandalone active="home" />
      </View>
    );
  }

  const percentual = calcPercentual(campanha.valorArrecadado, campanha.metaValor);
  const dias = getDiasRestantes(campanha);
  const encerrada = campanha.status === 'encerrada';
  const localizacao = [campanha.cidade, campanha.uf].filter(Boolean).join(', ');
  const criador = getCriador(campanha);
  const criadorEhInstituicao = criador?.tipo === 'instituicao';
  const criadorSubtitulo = criador
    ? criadorEhInstituicao
      ? `Instituição${criador.cnpj ? ` · CNPJ ${criador.cnpj}` : ''}`
      : 'Vaquinha de pessoa física'
    : '';

  const descricao = campanha.descricao?.trim() || campanha.descricaoCurta?.trim() || '';
  const descricaoLonga = descricao.length > DESCRICAO_TRUNCATE_LENGTH;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View>
          {campanha.imagemUri ? (
            <Image source={{ uri: campanha.imagemUri }} style={styles.hero} resizeMode="cover" />
          ) : (
            <View style={[styles.hero, styles.heroFallback]}>
              <ImageIcon size={44} color={colors.navy} />
            </View>
          )}
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.45)', 'transparent']}
            style={styles.heroGradient}
            pointerEvents="none"
          />
          <TouchableOpacity
            style={[styles.backButton, { top: insets.top + 8 }]}
            hitSlop={10}
            activeOpacity={0.85}
            accessibilityLabel="Voltar"
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={20} color={colors.navy} />
          </TouchableOpacity>
          {encerrada ? (
            <View style={[styles.encerradaBadge, { top: insets.top + 12 }]}>
              <Text style={styles.encerradaText}>ENCERRADA</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.sheet}>
          <View style={styles.metaRow}>
            <CategoryChip categoria={campanha.categoria} />
            {dias != null && !encerrada ? (
              <Text style={styles.days}>Faltam {dias} dias</Text>
            ) : null}
          </View>

          <Text style={styles.title}>{campanha.titulo}</Text>

          {localizacao ? (
            <View style={styles.locationRow}>
              <MapPin size={14} color={colors.textSecondary} style={styles.locationIcon} />
              <Text style={styles.location}>{localizacao}</Text>
            </View>
          ) : null}

          <View style={styles.progressCard}>
            <View style={styles.progressTopRow}>
              <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                <Text style={styles.raised}>{formatBRLCompact(campanha.valorArrecadado)}</Text>
                <Text style={styles.goal}> de {formatBRLCompact(campanha.metaValor)}</Text>
              </Text>
              <Badge label={`${percentual}%`} variant="status" />
            </View>
            <ProgressBar percent={percentual} />
            <View style={styles.supportersRow}>
              <HeartHandshake size={14} color={colors.navy} style={styles.supportersIcon} />
              <Text style={styles.supportersText}>
                {campanha.qtdApoiadores ?? 0} apoiadores
              </Text>
            </View>
          </View>

          {criador ? (
            <View style={styles.instituicaoCard}>
              {criador.logoUri ? (
                <Image source={{ uri: criador.logoUri }} style={styles.instituicaoAvatar} />
              ) : (
                <View style={[styles.instituicaoAvatar, styles.instituicaoAvatarFallback]}>
                  <Text style={styles.instituicaoSigla}>{criador.sigla}</Text>
                </View>
              )}
              <View style={styles.instituicaoInfo}>
                <View style={styles.criadorNomeRow}>
                  <Text style={styles.instituicaoNome} numberOfLines={1}>
                    {criador.nome}
                  </Text>
                  {criadorEhInstituicao && criador.verificada ? (
                    <View style={styles.verifiedSeal} accessibilityLabel="Instituição verificada">
                      <Check size={10} color={colors.white} strokeWidth={3.5} />
                    </View>
                  ) : null}
                </View>
                <Text style={styles.instituicaoApoiadores} numberOfLines={2}>
                  {criadorSubtitulo} · {criador.apoiadores} apoiadores
                </Text>
              </View>
            </View>
          ) : null}

          {descricao ? (
            <View style={styles.aboutSection}>
              <Text style={styles.sectionTitle}>Sobre a campanha</Text>
              <Text style={styles.aboutText} numberOfLines={sobreExpandido ? undefined : 6}>
                {descricao}
              </Text>
              {descricaoLonga && !sobreExpandido ? (
                <TouchableOpacity onPress={() => setSobreExpandido(true)} activeOpacity={0.7}>
                  <Text style={styles.verMais}>Ver mais ›</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          <PrimaryButton
            title={encerrada ? 'Campanha encerrada' : 'Apoiar esta campanha'}
            icon={Heart}
            disabled={encerrada}
            onPress={() => showComingSoon('Fluxo de doação')}
          />
        </View>
      </ScrollView>

      <BottomNavBarStandalone active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  hero: {
    width: '100%',
    height: 220,
  },
  heroFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  backButtonOnLight: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  encerradaBadge: {
    position: 'absolute',
    right: 16,
    backgroundColor: colors.dangerBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  encerradaText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.danger,
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  days: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    marginRight: 6,
  },
  location: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  progressCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 16,
    gap: 10,
    ...cardShadow,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  raised: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  goal: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  supportersRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  supportersIcon: {
    marginRight: 6,
  },
  supportersText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  instituicaoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 12,
    gap: 12,
    ...cardShadow,
  },
  instituicaoAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  instituicaoAvatarFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instituicaoSigla: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  instituicaoInfo: {
    flex: 1,
    gap: 2,
  },
  criadorNomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  verifiedSeal: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.link,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instituicaoNome: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  instituicaoApoiadores: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  aboutSection: {
    gap: 8,
  },
  sectionTitle: {
    ...typography.sectionTitle,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.navy,
  },
  verMais: {
    fontSize: 14,
    color: colors.link,
  },
});
