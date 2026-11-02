import React, { useCallback, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Calendar,
  Check,
  Globe,
  Heart,
  HeartHandshake,
  Image as ImageIcon,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Settings,
} from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import SectionHeader from '../components/SectionHeader';
import CampaignGridCard from '../components/CampaignGridCard';
import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, cardShadow, typography } from '../theme';
import type { Campanha, Instituicao } from '../types/models';
import { getCampanhas, getInstituicao } from '../services/storage';
import { formatCurrencyBRL, getYearFromISO } from '../services/formatters';
import { showComingSoon } from '../services/feedback';
import { useSession } from '../services/session';
import type { RootStackParamList } from '../navigation/types';

const DESCRICAO_TRUNCATE_LENGTH = 220;

export default function VisualizarPerfilInstitucionalScreen({
  insideTab = false,
}: {
  insideTab?: boolean;
}) {
  const [instituicao, setInstituicao] = useState<Instituicao | null>(null);
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [sobreExpandido, setSobreExpandido] = useState(false);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { signOut } = useSession();

  const handleLogout = useCallback(() => {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => void signOut() },
    ]);
  }, [signOut]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getInstituicao(), getCampanhas()]).then(([i, c]) => {
        if (!active) return;
        setInstituicao(i);
        setCampanhas(c);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const campanhasDaInstituicao = instituicao
    ? campanhas.filter((c) => c.instituicaoId === instituicao.id && c.status !== 'encerrada')
    : [];

  const totalArrecadado = campanhasDaInstituicao.reduce(
    (sum, c) => sum + (c.valorArrecadado || 0),
    0,
  );
  const anoCadastro = getYearFromISO(instituicao?.criadoEm);

  const descricao = instituicao?.descricao?.trim() ?? '';
  const descricaoLonga = descricao.length > DESCRICAO_TRUNCATE_LENGTH;

  const localizacao = [instituicao?.cidade, instituicao?.uf].filter(Boolean).join(' - ');

  return (
    <ScreenScaffold
      bottomNavActive={insideTab ? undefined : 'perfil'}
      contentContainerStyle={styles.content}
    >
      <View>
        {instituicao?.bannerUri ? (
          <Image source={{ uri: instituicao.bannerUri }} style={styles.banner} resizeMode="cover" />
        ) : (
          <View style={[styles.banner, styles.bannerFallback]}>
            <ImageIcon size={32} color={colors.textSecondary} />
          </View>
        )}
        <TouchableOpacity
          style={styles.settingsButton}
          hitSlop={10}
          activeOpacity={0.75}
          accessibilityLabel="Editar instituição"
          onPress={() => navigation.navigate('EditarInstituicao')}
        >
          <Settings size={16} color={colors.navy} />
        </TouchableOpacity>
      </View>

      <View style={styles.padded}>
        <View style={styles.avatarWrapper}>
          <Avatar
            uri={instituicao?.logoUri}
            fallbackIcon="building"
            size={96}
            backgroundColor={colors.card}
          />
        </View>

        <View style={styles.identityRow}>
          <View style={styles.identityInfo}>
            <View style={styles.nameRow}>
              <Text
                style={[styles.name, !instituicao?.nome && styles.placeholderText]}
                numberOfLines={2}
              >
                {instituicao?.nome || 'Instituição'}
              </Text>
              {instituicao?.verificada ? (
                <View style={styles.verifiedSeal} accessibilityLabel="Instituição verificada">
                  <Check size={11} color={colors.white} strokeWidth={3.5} />
                </View>
              ) : null}
            </View>
            {instituicao?.areaAtuacao ? (
              <Text style={styles.areaAtuacao} numberOfLines={1}>
                {instituicao.areaAtuacao}
              </Text>
            ) : null}
            <Text style={[styles.cnpj, !instituicao?.cnpj && styles.placeholderText]} numberOfLines={1}>
              {instituicao?.cnpj ? `CNPJ ${instituicao.cnpj}` : 'CNPJ não informado'}
            </Text>
          </View>
          <Badge label="Instituição parceira" variant="instituicao" />
        </View>

        <View style={styles.statsRow}>
          <StatCard icon={Heart} value={formatCurrencyBRL(totalArrecadado)} label="Total arrecadado" />
          <StatCard icon={HeartHandshake} value={String(campanhasDaInstituicao.length)} label="Campanhas" />
          <StatCard
            icon={Calendar}
            value={anoCadastro ? `Desde ${anoCadastro}` : '—'}
            label="na Clareo"
          />
        </View>

        <Text style={styles.sectionTitle}>Sobre a instituição</Text>
        <View style={styles.aboutCard}>
          {descricao ? (
            <>
              <Text style={styles.aboutText} numberOfLines={sobreExpandido ? undefined : 4}>
                {descricao}
              </Text>
              {descricaoLonga && !sobreExpandido ? (
                <TouchableOpacity onPress={() => setSobreExpandido(true)} activeOpacity={0.7}>
                  <Text style={styles.verMais}>Ver mais ›</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <Text style={styles.aboutEmpty}>Nenhuma descrição informada.</Text>
          )}
        </View>

        {instituicao?.emailContato || instituicao?.telefone || instituicao?.site || localizacao ? (
          <>
            <Text style={styles.sectionTitle}>Informações de contato</Text>
            <View style={styles.contactList}>
              {instituicao?.emailContato ? <InfoRow icon={Mail} text={instituicao.emailContato} /> : null}
              {instituicao?.telefone ? <InfoRow icon={Phone} text={instituicao.telefone} /> : null}
              {instituicao?.site ? <InfoRow icon={Globe} text={instituicao.site} /> : null}
              {localizacao ? <InfoRow icon={MapPin} text={localizacao} /> : null}
            </View>
          </>
        ) : null}

        <SectionHeader
          title="Minhas campanhas"
          linkLabel="Ver todas ›"
          onLinkPress={() => {
            if (instituicao) {
              navigation.navigate('ListaCampanhas', {
                titulo: 'Campanhas da instituição',
                instituicaoId: instituicao.id,
              });
            }
          }}
        />
        <View style={styles.grid}>
          <TouchableOpacity
            style={styles.newCampaignCard}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('CampanhaForm', {})}
            accessibilityLabel="Criar nova campanha"
          >
            <Plus size={24} color={colors.navy} />
            <Text style={styles.newCampaignText}>Nova campanha</Text>
          </TouchableOpacity>
          {campanhasDaInstituicao.map((campanha) => (
            <CampaignGridCard
              key={campanha.id}
              titulo={campanha.titulo}
              valorArrecadado={campanha.valorArrecadado}
              metaValor={campanha.metaValor}
              imagem={campanha.imagemUri}
              onPress={() => navigation.navigate('CampanhaForm', { campanhaId: campanha.id })}
            />
          ))}
        </View>

        <PrimaryButton
          title="Doar para esta instituição"
          icon={Heart}
          onPress={() => showComingSoon('Fluxo de doação')}
        />
        <PrimaryButton
          title="Sair da conta"
          icon={LogOut}
          variant="dangerOutline"
          onPress={handleLogout}
        />
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 0,
    paddingTop: 0,
    gap: 0,
  },
  banner: {
    width: '100%',
    height: 100,
  },
  bannerFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsButton: {
    position: 'absolute',
    top: 12,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  padded: {
    paddingHorizontal: 16,
    gap: 12,
    paddingBottom: 32,
  },
  avatarWrapper: {
    marginTop: -44,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  identityInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  verifiedSeal: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.link,
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaAtuacao: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  cnpj: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  placeholderText: {
    color: colors.placeholder,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    marginTop: 8,
  },
  aboutCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.cardSmall,
    padding: 16,
    gap: 8,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.navy,
  },
  aboutEmpty: {
    fontSize: 14,
    fontStyle: 'italic',
    color: colors.placeholder,
  },
  verMais: {
    fontSize: 14,
    color: colors.link,
  },
  contactList: {
    gap: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  newCampaignCard: {
    flexBasis: '48%',
    flexGrow: 1,
    minHeight: 190,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.navy,
    borderRadius: radius.cardSmall,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.cardAlt,
  },
  newCampaignText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
});
