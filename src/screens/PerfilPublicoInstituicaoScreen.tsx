import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import {
  BadgeCheck,
  Building,
  Check,
  Globe,
  Heart,
  MapPin,
  Phone,
  Send,
  Star,
  ThumbsUp,
} from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import InfoRow from '../components/InfoRow';
import FormField from '../components/FormField';
import CampaignGridCard from '../components/CampaignGridCard';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, cardShadow, typography } from '../theme';
import type { Usuario } from '../types/models';
import { getUsuario } from '../services/storage';
import {
  addComentarioInstituicao,
  getPerfilPublicoInstituicao,
  toggleCurtidaComentario,
  type PerfilPublicoInstituicao,
} from '../services/instituicaoPublica';
import { formatCurrencyBRL } from '../services/formatters';
import type { RootStackParamList } from '../navigation/types';

/**
 * Perfil público da instituição (visão do doador), com métricas de
 * credibilidade, campanhas ativas e comentários.
 * Adaptado da InstitutionProfileScreen da v1 (autoria: GabrielHR0).
 */

type Props = NativeStackScreenProps<RootStackParamList, 'PerfilPublicoInstituicao'>;

const SELOS_FIXOS = ['CNPJ Ativo', 'NF-e Verificadas', 'Conselho Fiscal'];

export default function PerfilPublicoInstituicaoScreen({ route, navigation }: Props) {
  const { nome, slug } = route.params;
  const [perfil, setPerfil] = useState<PerfilPublicoInstituicao | null | undefined>(undefined);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [comentario, setComentario] = useState('');
  const [nota, setNota] = useState(5);
  const [publicando, setPublicando] = useState(false);

  const load = useCallback(async () => {
    const [p, u] = await Promise.all([
      getPerfilPublicoInstituicao(nome, slug),
      getUsuario(),
    ]);
    setPerfil(p);
    setUsuario(u);
  }, [nome, slug]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (perfil === undefined) {
    return <ScreenScaffold bottomNavActive="home" />;
  }

  if (perfil === null) {
    return (
      <ScreenScaffold bottomNavActive="home">
        <BackTitle title="Instituição" />
        <EmptyState icon={Building} message="Instituição não encontrada" />
      </ScreenScaffold>
    );
  }

  const { metricas } = perfil;
  const temMetricas = metricas.credibilidade > 0;
  const totalArrecadado = perfil.campanhas.reduce((acc, c) => acc + (c.valorArrecadado || 0), 0);
  const totalApoiadores = perfil.campanhas.reduce((acc, c) => acc + (c.qtdApoiadores || 0), 0);
  const localizacao = [perfil.cidade, perfil.uf].filter(Boolean).join(' - ');

  const handlePublicar = async () => {
    const conteudo = comentario.trim();
    if (!conteudo || publicando) return;
    setPublicando(true);
    try {
      const autorNome = usuario?.nomeCompleto?.trim() || 'Usuário Clareo';
      const primeiroNome = autorNome.split(/\s+/)[0]?.toLowerCase() ?? 'usuario';
      await addComentarioInstituicao(perfil.nome, perfil, {
        autorNome,
        autorHandle: `@${primeiroNome}`,
        nota,
        conteudo,
      });
      setComentario('');
      setNota(5);
      await load();
    } catch {
      Alert.alert('Erro', 'Não foi possível publicar o comentário.');
    } finally {
      setPublicando(false);
    }
  };

  const handleCurtir = async (comentarioId: string) => {
    await toggleCurtidaComentario(perfil.nome, perfil, comentarioId);
    await load();
  };

  return (
    <ScreenScaffold bottomNavActive="home">
      <BackTitle title="Instituição" />

      <View style={styles.headerCard}>
        <View style={styles.headerRow}>
          <View>
            <Avatar uri={perfil.logoUri} fallbackIcon="building" size={72} />
            {perfil.verificada ? (
              <View style={styles.verifiedSeal} accessibilityLabel="Instituição verificada">
                <Check size={12} color={colors.white} strokeWidth={3.5} />
              </View>
            ) : null}
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.nome} numberOfLines={2}>
              {perfil.nome}
            </Text>
            <Badge
              label={perfil.verificada ? 'Instituição verificada' : 'Em verificação'}
              variant="instituicao"
            />
            {metricas.anoFundacao ? (
              <Text style={styles.desde}>Desde {metricas.anoFundacao}</Text>
            ) : null}
          </View>
        </View>
        {metricas.missao ? <Text style={styles.missao}>{metricas.missao}</Text> : null}
        <View style={styles.infoList}>
          {perfil.cnpj ? <InfoRow icon={BadgeCheck} text={`CNPJ ${perfil.cnpj}`} /> : null}
          {localizacao ? <InfoRow icon={MapPin} text={localizacao} /> : null}
          {metricas.site ? <InfoRow icon={Globe} text={metricas.site} /> : null}
          {metricas.telefone ? <InfoRow icon={Phone} text={metricas.telefone} /> : null}
        </View>
      </View>

      {temMetricas ? (
        <>
          <Text style={styles.sectionTitle}>Métricas de credibilidade</Text>
          <View style={styles.metricasGrid}>
            <View style={styles.metricaCard}>
              <Text style={styles.metricaValor}>
                {metricas.credibilidade.toFixed(1)}{' '}
                <Text style={styles.metricaSufixo}>/ 5.0</Text>
              </Text>
              <Text style={styles.metricaLabel}>Índice de Confiança</Text>
            </View>
            <View style={styles.metricaCard}>
              <Text style={styles.metricaValor}>{metricas.taxaTransparencia}%</Text>
              <Text style={styles.metricaLabel}>Contas Prestadas</Text>
            </View>
            <View style={styles.metricaCard}>
              <Text style={styles.metricaValor}>{formatCurrencyBRL(totalArrecadado)}</Text>
              <Text style={styles.metricaLabel}>Arrecadado ({totalApoiadores} apoios)</Text>
            </View>
            <View style={styles.metricaCard}>
              <Text style={styles.metricaValor}>{metricas.impacto}</Text>
              <Text style={styles.metricaLabel}>{metricas.auditorias} auditorias</Text>
            </View>
          </View>
          <View style={styles.selosRow}>
            {SELOS_FIXOS.map((selo) => (
              <View key={selo} style={styles.seloChip}>
                <Check size={12} color={colors.badgeStatusText} strokeWidth={3.5} />
                <Text style={styles.seloTexto}>{selo}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <View style={styles.campanhasHeader}>
        <Text style={styles.sectionTitle}>Campanhas</Text>
        <Badge label={String(perfil.campanhas.length)} variant="instituicao" />
      </View>
      {perfil.campanhas.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={Heart} message="Nenhuma campanha ativa no momento" />
        </View>
      ) : (
        <View style={styles.grid}>
          {perfil.campanhas.map((campanha) => (
            <CampaignGridCard
              key={campanha.id}
              titulo={campanha.titulo}
              valorArrecadado={campanha.valorArrecadado}
              metaValor={campanha.metaValor}
              imagem={campanha.imagemUri}
              onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: campanha.id })}
            />
          ))}
        </View>
      )}

      {perfil.atualizacoes && perfil.atualizacoes.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Atualizações recentes</Text>
          {perfil.atualizacoes.map((atualizacao) => (
            <View key={atualizacao.id} style={styles.atualizacaoCard}>
              <View style={styles.atualizacaoMeta}>
                <Badge
                  label={atualizacao.tipo}
                  variant={atualizacao.tipo === 'Prestação de Contas' ? 'status' : 'doador'}
                />
                <Text style={styles.atualizacaoData}>{atualizacao.data}</Text>
              </View>
              <Text style={styles.atualizacaoTitulo}>{atualizacao.titulo}</Text>
              <Text style={styles.atualizacaoDescricao}>{atualizacao.descricao}</Text>
            </View>
          ))}
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Comentários</Text>
      <View style={styles.composerCard}>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((valor) => (
            <TouchableOpacity
              key={valor}
              onPress={() => setNota(valor)}
              accessibilityLabel={`Avaliar com ${valor} estrelas`}
              accessibilityRole="button"
              hitSlop={6}
            >
              <Star
                size={22}
                color={valor <= nota ? '#C2611A' : colors.placeholder}
                fill={valor <= nota ? '#C2611A' : 'transparent'}
              />
            </TouchableOpacity>
          ))}
        </View>
        <FormField
          label="Seu comentário"
          value={comentario}
          onChangeText={setComentario}
          placeholder="Conte como foi sua experiência com esta instituição"
          multiline
          maxLength={300}
        />
        <PrimaryButton
          title={publicando ? 'Publicando…' : 'Publicar comentário'}
          icon={Send}
          onPress={handlePublicar}
          disabled={!comentario.trim() || publicando}
        />
      </View>

      {perfil.comentarios.map((c) => (
        <View key={c.id} style={styles.comentarioCard}>
          <View style={styles.comentarioHeader}>
            <View style={styles.comentarioAvatar}>
              <Text style={styles.comentarioSigla}>
                {c.autorNome.trim().charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
            <View style={styles.comentarioInfo}>
              <View style={styles.comentarioNomeRow}>
                <Text style={styles.comentarioNome} numberOfLines={1}>
                  {c.autorNome}
                </Text>
                {c.doadorVerificado ? <Badge label="Doador Verificado" variant="status" /> : null}
              </View>
              <Text style={styles.comentarioMeta}>
                {c.autorHandle} • {c.data}
              </Text>
            </View>
            <Badge label={`${c.nota}.0`} variant="beneficiario" />
          </View>
          <Text style={styles.comentarioConteudo}>{c.conteudo}</Text>
          <TouchableOpacity
            style={styles.curtirButton}
            activeOpacity={0.75}
            onPress={() => void handleCurtir(c.id)}
            accessibilityLabel={`Útil, ${c.curtidas} curtidas`}
            accessibilityRole="button"
          >
            <ThumbsUp
              size={14}
              color={c.curtido ? colors.link : colors.textSecondary}
              fill={c.curtido ? colors.link : 'transparent'}
            />
            <Text style={[styles.curtirTexto, c.curtido && styles.curtirTextoAtivo]}>
              Útil ({c.curtidas})
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 16,
    gap: 14,
    ...cardShadow,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  verifiedSeal: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.link,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  headerInfo: {
    flex: 1,
    gap: 6,
    alignItems: 'flex-start',
  },
  nome: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  desde: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  missao: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  infoList: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.sectionTitle,
  },
  metricasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricaCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 4,
    ...cardShadow,
  },
  metricaValor: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  metricaSufixo: {
    fontSize: 11,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  metricaLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  selosRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  seloChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.badgeStatusBg,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  seloTexto: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.badgeStatusText,
  },
  campanhasHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    ...cardShadow,
  },
  atualizacaoCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 8,
    ...cardShadow,
  },
  atualizacaoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  atualizacaoData: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  atualizacaoTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
    lineHeight: 20,
  },
  atualizacaoDescricao: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  composerCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 12,
    ...cardShadow,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  comentarioCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 10,
    ...cardShadow,
  },
  comentarioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  comentarioAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comentarioSigla: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  comentarioInfo: {
    flex: 1,
    gap: 2,
  },
  comentarioNomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comentarioNome: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  comentarioMeta: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  comentarioConteudo: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.navy,
  },
  curtirButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  curtirTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  curtirTextoAtivo: {
    color: colors.link,
  },
});
