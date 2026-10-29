import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge, Button, Card, Input } from '../../components';
import { colors, spacing, typography, radius, shadows } from '../../theme';
import { MainTabParamList } from '../../types/navigation';
import { useCampaigns } from '../../contexts/CampaignContext';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../data/campaigns';

type Props = BottomTabScreenProps<MainTabParamList, 'InstitutionProfile'>;

export function InstitutionProfileScreen({ route, navigation }: Props) {
  const { institutionSlug, fromCampaignId } = route.params;
  const { user } = useAuth();
  const {
    getInstitutionBySlug,
    getCampaignsByInstitution,
    getCampaignById,
    addInstitutionComment,
    toggleLikeInstitutionComment,
  } = useCampaigns();

  const [newCommentText, setNewCommentText] = useState('');
  const [selectedRating, setSelectedRating] = useState<number>(5);

  const institution = getInstitutionBySlug(institutionSlug);
  const institutionCampaigns = getCampaignsByInstitution(institutionSlug);
  const originCampaign = fromCampaignId ? getCampaignById(fromCampaignId) : undefined;

  if (!institution) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundTitle}>Instituição não encontrada</Text>
        <Button
          title="Voltar"
          variant="outline"
          fullWidth={false}
          onPress={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const totalRaisedAllCampaigns = institutionCampaigns.reduce(
    (acc, c) => acc + c.raisedAmount,
    0
  );
  const totalDonorsAllCampaigns = institutionCampaigns.reduce(
    (acc, c) => acc + c.donorsCount,
    0
  );

  const handlePublishComment = () => {
    if (!newCommentText.trim()) {
      Alert.alert('Atenção', 'Escreva uma mensagem antes de publicar seu comentário.');
      return;
    }

    addInstitutionComment(
      institution.slug || institutionSlug,
      user?.name || 'Usuário Clareo',
      user?.username || '@usuario',
      newCommentText.trim(),
      selectedRating
    );

    setNewCommentText('');
    setSelectedRating(5);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Barra de Fluxo Rápido (Breadcrumb Campanha <-> Instituição) */}
        <View style={styles.topNavigationRow}>
          <View style={styles.breadcrumbRow}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Explore')}
              style={styles.breadcrumbLink}
              activeOpacity={0.75}
            >
              <Ionicons name="compass-outline" size={15} color={colors.primary} />
              <Text style={styles.breadcrumbLinkText}>Campanhas</Text>
            </TouchableOpacity>

            {originCampaign && (
              <>
                <Ionicons
                  name="chevron-forward"
                  size={14}
                  color={colors.textMuted}
                  style={styles.breadcrumbSeparator}
                />
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('CampaignDetails', {
                      campaignId: originCampaign.id,
                    })
                  }
                  style={styles.breadcrumbLink}
                  activeOpacity={0.75}
                >
                  <Ionicons name="heart-outline" size={14} color={colors.primary} />
                  <Text style={styles.breadcrumbLinkText} numberOfLines={1}>
                    Voltar à Doação
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <Ionicons
              name="chevron-forward"
              size={14}
              color={colors.textMuted}
              style={styles.breadcrumbSeparator}
            />
            <Text style={styles.breadcrumbCurrent} numberOfLines={1}>
              Instituição
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              Alert.alert(
                'Compartilhar Instituição',
                `Link do perfil público de "${institution.name}" pronto para compartilhar!`
              )
            }
            style={styles.circleBtn}
            activeOpacity={0.8}
          >
            <Ionicons name="share-social-outline" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.bodyContainer}>
          {/* 1. Cabeçalho da Instituição (Logo/Foto, Nome e Informações Relevantes) */}
          <Card variant="elevated" padding="lg" style={styles.profileHeaderCard}>
            <View style={styles.logoAndBadgeWrapper}>
              <Avatar
                name={institution.name}
                imageUri={institution.avatarUri}
                size="xl"
              />
              {institution.verified && (
                <View style={styles.verifiedBadgeFloating}>
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={colors.primary}
                  />
                </View>
              )}
            </View>

            <Text style={styles.institutionName}>{institution.name}</Text>

            <View style={styles.tagsRow}>
              <Badge
                label={
                  institution.verified
                    ? 'ONG Verificada'
                    : 'Em Verificação'
                }
                variant={institution.verified ? 'primary' : 'warning'}
              />
              {institution.foundedYear > 0 && (
                <Badge
                  label={`Desde ${institution.foundedYear}`}
                  variant="secondary"
                />
              )}
            </View>

            <Text style={styles.missionText}>{institution.mission}</Text>

            {/* Informações Relevantes (CNPJ, Localização, Site, Telefone) */}
            <View style={styles.infoGrid}>
              <View style={styles.infoRowItem}>
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.infoLabel}>CNPJ:</Text>
                <Text style={styles.infoValue}>{institution.cnpj}</Text>
              </View>

              <View style={styles.infoRowItem}>
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.infoLabel}>Sede:</Text>
                <Text style={styles.infoValue}>{institution.location}</Text>
              </View>

              {institution.website ? (
                <View style={styles.infoRowItem}>
                  <Ionicons
                    name="globe-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={styles.infoLabel}>Site:</Text>
                  <Text style={[styles.infoValue, styles.linkText]}>
                    {institution.website}
                  </Text>
                </View>
              ) : null}

              <View style={styles.infoRowItem}>
                <Ionicons
                  name="call-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text style={styles.infoLabel}>Contato:</Text>
                <Text style={styles.infoValue}>{institution.phone}</Text>
              </View>
            </View>
          </Card>

          {/* 2. Métricas de Credibilidade e Transparência */}
          {institution.credibilityScore > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Métricas de Credibilidade</Text>
                <Text style={styles.sectionSubtitle}>
                  Indicadores de transparência, auditoria e impacto real
                </Text>
              </View>
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={colors.success}
              />
            </View>

            <View style={styles.metricsGrid}>
              <Card variant="elevated" padding="md" style={styles.metricBox}>
                <View style={styles.metricIconCircle}>
                  <Ionicons name="star" size={18} color={colors.warning} />
                </View>
                <Text style={styles.metricBigValue}>
                  {institution.credibilityScore.toFixed(1)} / 5.0
                </Text>
                <Text style={styles.metricLabel}>Índice de Confiança</Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.metricBox}>
                <View
                  style={[
                    styles.metricIconCircle,
                    { backgroundColor: colors.successSoft },
                  ]}
                >
                  <Ionicons
                    name="receipt-outline"
                    size={18}
                    color={colors.success}
                  />
                </View>
                <Text style={[styles.metricBigValue, { color: colors.success }]}>
                  {institution.transparencyRate}%
                </Text>
                <Text style={styles.metricLabel}>Contas Prestadas</Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.metricBox}>
                <View
                  style={[
                    styles.metricIconCircle,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="cash-outline"
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.metricBigValue, { color: colors.primary }]}>
                  {formatCurrency(totalRaisedAllCampaigns)}
                </Text>
                <Text style={styles.metricLabel}>
                  Arrecadado ({totalDonorsAllCampaigns} doações)
                </Text>
              </Card>

              <Card variant="elevated" padding="md" style={styles.metricBox}>
                <View
                  style={[
                    styles.metricIconCircle,
                    { backgroundColor: colors.secondarySoft },
                  ]}
                >
                  <Ionicons
                    name="heart-outline"
                    size={18}
                    color={colors.secondaryDark}
                  />
                </View>
                <Text style={styles.metricBigValue}>
                  {institution.beneficiariesCount}
                </Text>
                <Text style={styles.metricLabel}>
                  Impacto ({institution.auditsCompleted} auditorias)
                </Text>
              </Card>
            </View>

            {/* Selos de Conformidade */}
            <Card variant="outlined" padding="sm" style={styles.sealsCard}>
              <View style={styles.sealsRow}>
                <View style={styles.sealItem}>
                  <Ionicons
                    name="checkmark-done-circle"
                    size={18}
                    color={colors.success}
                  />
                  <Text style={styles.sealText}>CNPJ Ativo</Text>
                </View>
                <View style={styles.sealItem}>
                  <Ionicons
                    name="checkmark-done-circle"
                    size={18}
                    color={colors.success}
                  />
                  <Text style={styles.sealText}>NF-e Verificadas</Text>
                </View>
                <View style={styles.sealItem}>
                  <Ionicons
                    name="checkmark-done-circle"
                    size={18}
                    color={colors.success}
                  />
                  <Text style={styles.sealText}>Conselho Fiscal</Text>
                </View>
              </View>
            </Card>
          </View>
          )}

          {/* 3. Todas as Campanhas da Instituição */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Campanhas da Instituição</Text>
                <Text style={styles.sectionSubtitle}>
                  Toque em uma campanha para ver detalhes e prestação de contas
                </Text>
              </View>
              <Badge
                label={`${institutionCampaigns.length} ${
                  institutionCampaigns.length === 1 ? 'campanha' : 'campanhas'
                }`}
                variant="primary"
              />
            </View>

            {institutionCampaigns.map((camp) => {
              const ratio =
                camp.goalAmount > 0
                  ? Math.min(camp.raisedAmount / camp.goalAmount, 1)
                  : 0;
              const pct =
                camp.goalAmount > 0
                  ? Math.round((camp.raisedAmount / camp.goalAmount) * 100)
                  : 0;

              return (
                <Card
                  key={camp.id}
                  variant="elevated"
                  padding="sm"
                  onPress={() =>
                    navigation.navigate('CampaignDetails', {
                      campaignId: camp.id,
                    })
                  }
                  style={styles.campaignItemCard}
                >
                  <View style={styles.campaignRow}>
                    <Image
                      source={{ uri: camp.imageUri }}
                      style={styles.campaignThumb}
                    />
                    <View style={styles.campaignItemInfo}>
                      <View style={styles.campaignBadgesRow}>
                        <Badge label={camp.category} variant="primary" />
                        {camp.isUrgent && (
                          <Badge
                            label="Urgente"
                            variant="error"
                            style={styles.mlXs}
                          />
                        )}
                      </View>
                      <Text style={styles.campaignItemTitle} numberOfLines={2}>
                        {camp.title}
                      </Text>
                      <Text style={styles.campaignMetaText}>
                        {formatCurrency(camp.raisedAmount)} de{' '}
                        {formatCurrency(camp.goalAmount)} ({pct}%)
                      </Text>

                      <View style={styles.miniProgressTrack}>
                        <View
                          style={[
                            styles.miniProgressFill,
                            { width: `${ratio * 100}%` },
                            pct >= 80 && { backgroundColor: colors.success },
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>

          {/* 4. Seção de Comentários e Depoimentos (Publicar & Visualizar) */}
          {institution.comments.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>
                  Comentários da Comunidade
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Deixe seu depoimento ou avaliação sobre a instituição
                </Text>
              </View>
              <Badge
                label={`${institution.comments.length} avaliações`}
                variant="secondary"
              />
            </View>

            {/* Formulário para publicar novo comentário */}
            <Card variant="elevated" padding="md" style={styles.commentComposerCard}>
              <Text style={styles.composerLabel}>Sua avaliação:</Text>
              <View style={styles.starsSelectorRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setSelectedRating(star)}
                    activeOpacity={0.7}
                    style={styles.starBtn}
                  >
                    <Ionicons
                      name={star <= selectedRating ? 'star' : 'star-outline'}
                      size={24}
                      color={colors.warning}
                    />
                  </TouchableOpacity>
                ))}
                <Text style={styles.ratingValueLabel}>
                  {selectedRating}.0 estrelas
                </Text>
              </View>

              <Input
                placeholder="Escreva seu comentário sobre esta instituição..."
                value={newCommentText}
                onChangeText={setNewCommentText}
                multiline
                containerStyle={styles.commentInputContainer}
              />

              <Button
                title="Publicar Comentário"
                variant="primary"
                size="sm"
                rightIcon="send"
                onPress={handlePublishComment}
              />
            </Card>

            {/* Lista de Comentários */}
            {institution.comments.map((comment) => (
              <Card
                key={comment.id}
                variant="outlined"
                padding="md"
                style={styles.commentCard}
              >
                <View style={styles.commentHeader}>
                  <Avatar name={comment.authorName} size="sm" />
                  <View style={styles.commentAuthorInfo}>
                    <View style={styles.commentNameRow}>
                      <Text style={styles.commentAuthorName}>
                        {comment.authorName}
                      </Text>
                      {comment.isVerifiedDonor && (
                        <Badge
                          label="Doador Verificado"
                          variant="success"
                          style={styles.mlXs}
                        />
                      )}
                    </View>
                    <Text style={styles.commentDateText}>
                      {comment.authorHandle} • {comment.date}
                    </Text>
                  </View>

                  <View style={styles.commentRatingBadge}>
                    <Ionicons name="star" size={13} color={colors.warning} />
                    <Text style={styles.commentRatingText}>
                      {comment.rating}.0
                    </Text>
                  </View>
                </View>

                <Text style={styles.commentBodyText}>{comment.content}</Text>

                <View style={styles.commentFooter}>
                  <TouchableOpacity
                    style={styles.likeCommentBtn}
                    activeOpacity={0.7}
                    onPress={() =>
                      toggleLikeInstitutionComment(
                        institution.slug || institutionSlug,
                        comment.id
                      )
                    }
                  >
                    <Ionicons
                      name={comment.liked ? 'thumbs-up' : 'thumbs-up-outline'}
                      size={16}
                      color={
                        comment.liked ? colors.primary : colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.likeCommentText,
                        comment.liked && {
                          color: colors.primary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      Útil ({comment.likes})
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  notFoundTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  topNavigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  breadcrumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
    marginRight: spacing.xs,
    gap: 2,
  },
  breadcrumbLink: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  breadcrumbLinkText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginLeft: 4,
  },
  breadcrumbSeparator: {
    marginHorizontal: 3,
  },
  breadcrumbCurrent: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  bodyContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  profileHeaderCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoAndBadgeWrapper: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  verifiedBadgeFloating: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: colors.surface,
    borderRadius: radius.full,
  },
  institutionName: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  missionText: {
    ...typography.bodySmall,
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  infoGrid: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.divider,
    gap: spacing.xs,
  },
  infoRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 6,
    marginRight: 4,
  },
  infoValue: {
    ...typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  linkText: {
    color: colors.primary,
    fontWeight: '600',
  },
  sectionBlock: {
    marginBottom: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h2,
  },
  sectionSubtitle: {
    ...typography.bodySmall,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  metricBox: {
    width: '48%',
    alignItems: 'flex-start',
  },
  metricIconCircle: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  metricBigValue: {
    ...typography.h3,
    fontWeight: '700',
    color: colors.text,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sealsCard: {
    backgroundColor: colors.surface,
  },
  sealsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  sealItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sealText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 4,
  },
  campaignItemCard: {
    marginBottom: spacing.sm,
  },
  campaignRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  campaignThumb: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    marginRight: spacing.sm,
  },
  campaignItemInfo: {
    flex: 1,
  },
  campaignBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  mlXs: {
    marginLeft: spacing.xs,
  },
  campaignItemTitle: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  campaignMetaText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 6,
  },
  miniProgressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  commentComposerCard: {
    marginBottom: spacing.md,
  },
  composerLabel: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  starsSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  starBtn: {
    marginRight: 6,
  },
  ratingValueLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  commentInputContainer: {
    marginBottom: spacing.sm,
  },
  commentCard: {
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  commentAuthorInfo: {
    flex: 1,
    marginLeft: spacing.xs,
  },
  commentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  commentAuthorName: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  commentDateText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  commentRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  commentRatingText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 3,
  },
  commentBodyText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  commentFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.xs,
  },
  likeCommentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeCommentText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
});

