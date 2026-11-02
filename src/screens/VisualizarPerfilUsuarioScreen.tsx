import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import {
  Calendar,
  ChevronRight,
  Heart,
  HeartHandshake,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
} from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import StatsPanel from '../components/StatsPanel';
import SectionHeader from '../components/SectionHeader';
import DonationCard from '../components/DonationCard';
import CampaignGridCard from '../components/CampaignGridCard';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, cardShadow } from '../theme';
import type { Campanha, Doacao, StatusDoacao, Usuario } from '../types/models';
import {
  buildUsuario,
  getCampanhas,
  getDoacoes,
  getUsuario,
  saveUsuario,
} from '../services/storage';
import { getVaquinhasDoUsuario, isBeneficiario } from '../services/beneficiario';
import { formatCurrencyBRL, getYearFromISO } from '../services/formatters';
import { showComingSoon } from '../services/feedback';
import { useSession } from '../services/session';
import type { RootStackParamList } from '../navigation/types';

const STATUS_LABELS: Record<StatusDoacao, string> = {
  concluida: 'Concluída',
  pendente: 'Pendente',
  cancelada: 'Cancelada',
};

export default function VisualizarPerfilUsuarioScreen() {
  const { signOut } = useSession();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [doacoes, setDoacoes] = useState<Doacao[]>([]);
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);

  const load = useCallback(async () => {
    const [u, d, c] = await Promise.all([getUsuario(), getDoacoes(), getCampanhas()]);
    setUsuario(u);
    setDoacoes(d);
    setCampanhas(c);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const campanhaPorId = useCallback(
    (id: string) => campanhas.find((c) => c.id === id),
    [campanhas],
  );

  const totalDoado = doacoes.reduce((sum, d) => sum + (d.valor || 0), 0);
  const qtdCampanhas = new Set(doacoes.map((d) => d.campanhaId)).size;
  const anoCadastro = getYearFromISO(usuario?.criadoEm);

  const vaquinhas = usuario ? getVaquinhasDoUsuario(campanhas, usuario.id) : [];
  const beneficiario = isBeneficiario(campanhas, usuario?.id);

  const doacoesRecentes = [...doacoes]
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
    .slice(0, 3);

  const handleChangePhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;
    const fotoUri = result.assets[0]?.uri;
    if (!fotoUri) return;
    const atualizado = buildUsuario({ ...usuario, fotoUri });
    await saveUsuario(atualizado);
    setUsuario(atualizado);
  }, [usuario]);

  const handleLogout = useCallback(() => {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => void signOut(),
      },
    ]);
  }, [signOut]);

  return (
    <ScreenScaffold>
      <View style={styles.profileCard}>
        <TouchableOpacity
          style={styles.settingsButton}
          hitSlop={10}
          activeOpacity={0.7}
          accessibilityLabel="Editar perfil"
          onPress={() => navigation.navigate('EditarPerfilUsuario')}
        >
          <Settings size={18} color={colors.navy} />
        </TouchableOpacity>
        <Avatar
          uri={usuario?.fotoUri}
          fallbackIcon="user"
          actionIcon="pencil"
          onActionPress={handleChangePhoto}
        />
        <View style={styles.profileInfo}>
          <Text
            style={[styles.profileName, !usuario?.nomeCompleto && styles.placeholderText]}
            numberOfLines={2}
          >
            {usuario?.nomeCompleto || 'Nome não informado'}
          </Text>
          <Text
            style={[styles.profileEmail, !usuario?.email && styles.placeholderText]}
            numberOfLines={1}
          >
            {usuario?.email || 'E-mail não informado'}
          </Text>
          <Badge
            label={beneficiario ? 'Beneficiário' : 'Doador'}
            variant={beneficiario ? 'beneficiario' : 'doador'}
          />
        </View>
      </View>

      <StatsPanel
        items={[
          {
            icon: <Heart size={22} color={colors.navy} fill={colors.navy} />,
            value: formatCurrencyBRL(totalDoado),
            label: 'Total doado',
          },
          {
            icon: <HeartHandshake size={22} color={colors.navy} />,
            value: String(qtdCampanhas),
            label: 'Campanhas',
          },
          {
            icon: <Calendar size={22} color={colors.navy} fill={colors.navy} />,
            value: anoCadastro ? `Desde ${anoCadastro}` : '—',
            label: 'na Clareo',
          },
        ]}
      />

      <SectionHeader
        title="Minhas vaquinhas"
        linkLabel="Ver todas ›"
        onLinkPress={() => {
          if (usuario) {
            navigation.navigate('ListaCampanhas', {
              titulo: 'Minhas vaquinhas',
              tipo: 'vaquinha',
              usuarioId: usuario.id,
            });
          }
        }}
      />
      <View style={styles.grid}>
        <TouchableOpacity
          style={styles.newVaquinhaCard}
          activeOpacity={0.75}
          onPress={() => navigation.navigate('CampanhaForm', {})}
          accessibilityLabel="Criar nova vaquinha"
        >
          <Plus size={24} color={colors.navy} />
          <Text style={styles.newVaquinhaText}>Nova vaquinha</Text>
        </TouchableOpacity>
        {vaquinhas.map((vaquinha) => (
          <CampaignGridCard
            key={vaquinha.id}
            titulo={vaquinha.titulo}
            valorArrecadado={vaquinha.valorArrecadado}
            metaValor={vaquinha.metaValor}
            imagem={vaquinha.imagemUri}
            onPress={() => navigation.navigate('CampanhaForm', { campanhaId: vaquinha.id })}
          />
        ))}
      </View>

      <SectionHeader
        title="Minhas doações"
        linkLabel="Ver todas ›"
        onLinkPress={() => navigation.navigate('HistoricoTransacoes')}
      />
      {doacoesRecentes.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={Heart} message="Você ainda não fez doações" />
        </View>
      ) : (
        doacoesRecentes.map((doacao) => {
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

      <TouchableOpacity
        style={styles.securityCard}
        activeOpacity={0.75}
        onPress={() => showComingSoon('Central de segurança')}
      >
        <ShieldCheck size={26} color={colors.navy} style={styles.securityIcon} />
        <View style={styles.securityBody}>
          <Text style={styles.securityTitle}>Segurança em primeiro lugar</Text>
          <Text style={styles.securityText}>
            Suas informações e doações estão protegidas com a máxima segurança.
          </Text>
        </View>
        <ChevronRight size={20} color={colors.navy} />
      </TouchableOpacity>

      <PrimaryButton
        title="Sair da conta"
        icon={LogOut}
        variant="dangerOutline"
        onPress={handleLogout}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 16,
    gap: 16,
    ...cardShadow,
  },
  settingsButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
  },
  profileInfo: {
    flex: 1,
    gap: 6,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
  },
  profileEmail: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  placeholderText: {
    color: colors.placeholder,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    ...cardShadow,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  newVaquinhaCard: {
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
  newVaquinhaText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    padding: 16,
    gap: 12,
  },
  securityIcon: {
    marginRight: 2,
  },
  securityBody: {
    flex: 1,
    gap: 4,
  },
  securityTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  securityText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
