import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge, Button, Card, Input } from '../../components';
import { colors, spacing, typography, radius, shadows } from '../../theme';
import { MainTabParamList } from '../../types/navigation';
import {
  useCampaigns,
  MIN_DONATION_AMOUNT,
} from '../../contexts/CampaignContext';
import { formatCurrency } from '../../data/campaigns';

type Props = BottomTabScreenProps<MainTabParamList, 'CampaignDetails'>;

const QUICK_AMOUNTS = [25, 50, 100, 200];

export function CampaignDetailsScreen({ route, navigation }: Props) {
  const { campaignId } = route.params;
  const {
    getCampaignById,
    savedIds,
    toggleSaveCampaign,
    walletBalance,
    validateDonation,
    donateToCampaign,
    loadCampaignDetails,
  } = useCampaigns();

  const [amountInput, setAmountInput] = useState<string>('50');

  const campaign = getCampaignById(campaignId);
  const institutionSlug = campaign?.institutionSlug;

  useEffect(() => {
    if (institutionSlug) {
      void loadCampaignDetails(institutionSlug, campaignId);
    }
  }, [campaignId, institutionSlug, loadCampaignDetails]);

  if (!campaign) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Text style={styles.notFoundTitle}>Campanha não encontrada</Text>
        <Button
          title="Voltar"
          variant="outline"
          fullWidth={false}
          onPress={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const isSaved = savedIds.includes(campaign.id);
  const progressRatio =
    campaign.goalAmount > 0
      ? Math.min(campaign.raisedAmount / campaign.goalAmount, 1)
      : 0;
  const percentage =
    campaign.goalAmount > 0
      ? Math.round((campaign.raisedAmount / campaign.goalAmount) * 100)
      : 0;
  const remainingToGoal = Math.max(0, campaign.goalAmount - campaign.raisedAmount);

  const parsedAmount = Number(amountInput.replace(',', '.'));
  const validation = validateDonation(campaign.id, parsedAmount);

  const totalAccountedFor = campaign.updates.reduce(
    (acc, upd) => acc + (upd.amountSpent || 0),
    0
  );

  const handleAmountChange = (text: string) => {
    const sanitized = text.replace(/[^0-9.,]/g, '');
    setAmountInput(sanitized);
  };

  const handleDonate = () => {
    const result = donateToCampaign(campaign.id, parsedAmount);

    if (!result.success) {
      if (result.code === 'INSUFFICIENT_BALANCE') {
        Alert.alert('Saldo Insuficiente', result.message, [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Recarregar Saldo',
            onPress: () => navigation.navigate('DonationHistory'),
          },
        ]);
      } else {
        Alert.alert('Não foi possível concluir a doação', result.message);
      }
      return;
    }

    Alert.alert(
      'Doação Simulada',
      `Sua contribuição de ${formatCurrency(parsedAmount)} para "${campaign.title}" foi registrada apenas neste dispositivo. Nenhum valor foi enviado ao backend.`
    );
  };

  const goToInstitution = () => {
    navigation.navigate('InstitutionProfile', {
      institutionSlug: campaign.institutionSlug || campaign.organizer,
      fromCampaignId: campaign.id,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Barra de Fluxo Rápido (Breadcrumb + Atalho para Instituição) */}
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
            <Ionicons
              name="chevron-forward"
              size={14}
              color={colors.textMuted}
              style={styles.breadcrumbSeparator}
            />
            <Text style={styles.breadcrumbCurrent} numberOfLines={1}>
              Doação
            </Text>
          </View>

          <View style={styles.heroRightActions}>
            <TouchableOpacity
              onPress={goToInstitution}
              style={styles.quickInstitutionPill}
              activeOpacity={0.8}
            >
              <Ionicons name="business-outline" size={14} color={colors.primary} />
              <Text style={styles.quickInstitutionPillText}>Instituição</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => toggleSaveCampaign(campaign.id)}
              style={styles.circleBtn}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isSaved ? colors.primary : colors.text}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  'Compartilhar Campanha',
                  `Link da campanha "${campaign.title}" pronto para compartilhar!`
                )
              }
              style={styles.circleBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="share-social-outline" size={18} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bodyContainer}>
          {/* 1. Foto no início (Alinhada com o título e o padding do conteúdo) */}
          <View style={styles.heroImageContainer}>
            <Image source={{ uri: campaign.imageUri }} style={styles.heroImage} />

            <View style={styles.heroBottomBadges}>
              <Badge label={campaign.category} variant="primary" />
              {campaign.isUrgent && (
                <Badge label="Urgente" variant="error" style={styles.mlXs} />
              )}
            </View>
          </View>

          {/* 2. Título da Campanha + Instituição */}
          <Text style={styles.campaignTitle}>{campaign.title}</Text>

          <TouchableOpacity
            style={styles.organizerCard}
            activeOpacity={0.8}
            onPress={goToInstitution}
          >
            <Avatar name={campaign.organizer} size="md" />
            <View style={styles.organizerInfo}>
              <View style={styles.organizerNameRow}>
                <Text style={styles.organizerName} numberOfLines={1}>
                  {campaign.organizer}
                </Text>
                {campaign.verified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={colors.primary}
                    style={styles.verifiedIcon}
                  />
                )}
              </View>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.locationText}>
                  {campaign.location} • Instituição Verificada
                </Text>
              </View>
            </View>

            <View style={styles.viewInstitutionBtn}>
              <Text style={styles.viewInstitutionBtnText}>Ver página</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.primary}
              />
            </View>
          </TouchableOpacity>

          {/* 3. Pequena Descrição */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>SOBRE A CAMPANHA</Text>
            <Text style={styles.descriptionText}>{campaign.description}</Text>
          </View>

          {/* 4. Barra de Progresso & Doação */}
          <Card variant="elevated" padding="md" style={styles.progressCard}>
            <View style={styles.amountsHeader}>
              <View>
                <Text style={styles.raisedCaption}>Valor arrecadado</Text>
                <Text style={styles.raisedBigValue}>
                  {formatCurrency(campaign.raisedAmount)}
                </Text>
              </View>
              <View style={styles.goalRight}>
                <Text style={styles.goalCaption}>
                  Meta de {formatCurrency(campaign.goalAmount)}
                </Text>
                <Badge
                  label={`${percentage}% atingido`}
                  variant={percentage >= 80 ? 'success' : 'primary'}
                />
              </View>
            </View>

            {/* Barra de Progresso */}
            <View style={styles.progressBarTrack}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressRatio * 100}%` },
                  percentage >= 80 && { backgroundColor: colors.success },
                ]}
              />
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="people-outline" size={16} color={colors.primary} />
                <Text style={styles.statText}>
                  <Text style={styles.statBold}>{campaign.donorsCount}</Text> doadores
                </Text>
              </View>

              <View style={styles.statItem}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={campaign.daysLeft <= 5 ? colors.error : colors.primary}
                />
                <Text style={styles.statText}>
                  Restam <Text style={styles.statBold}>{campaign.daysLeft} dias</Text>
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Saldo Disponível na Carteira */}
            <View style={styles.walletInfoBanner}>
              <View style={styles.walletInfoLeft}>
                <Ionicons
                  name="wallet-outline"
                  size={18}
                  color={walletBalance >= parsedAmount && parsedAmount > 0 ? colors.primary : colors.error}
                />
                <Text style={styles.walletInfoLabel}>
                  Saldo disponível:{' '}
                  <Text style={styles.walletInfoValue}>
                    {formatCurrency(walletBalance)}
                  </Text>
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => navigation.navigate('DonationHistory')}
                style={styles.topUpLinkBtn}
                activeOpacity={0.75}
              >
                <Text style={styles.topUpLinkText}>+ Recarregar</Text>
              </TouchableOpacity>
            </View>

            {/* Seleção rápida de valor para doação */}
            <Text style={styles.quickDonateTitle}>
              Escolha ou digite um valor (mín. {formatCurrency(MIN_DONATION_AMOUNT)}):
            </Text>
            <View style={styles.quickAmountsRow}>
              {QUICK_AMOUNTS.map((amount) => {
                const isSelected = parsedAmount === amount;
                const exceedsBalance = amount > walletBalance;
                return (
                  <TouchableOpacity
                    key={amount}
                    activeOpacity={0.75}
                    onPress={() => setAmountInput(String(amount))}
                    style={[
                      styles.amountPill,
                      isSelected && styles.amountPillActive,
                      exceedsBalance && styles.amountPillExceeds,
                    ]}
                  >
                    <Text
                      style={[
                        styles.amountPillText,
                        isSelected && styles.amountPillTextActive,
                        exceedsBalance && styles.amountPillTextExceeds,
                      ]}
                    >
                      R$ {amount}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Input
              label="Valor da doação (R$)"
              placeholder="Ex: 50"
              keyboardType="numeric"
              leftIcon="cash-outline"
              value={amountInput}
              onChangeText={handleAmountChange}
              error={!validation.success ? validation.message : undefined}
              helperText={
                validation.success && remainingToGoal > 0 && parsedAmount > remainingToGoal
                  ? `Nota: Faltam apenas ${formatCurrency(remainingToGoal)} para esta campanha atingir 100% da meta!`
                  : `Saldo restante após a doação: ${formatCurrency(
                      Math.max(0, walletBalance - (parsedAmount || 0))
                    )}`
              }
              containerStyle={styles.customAmountInput}
            />

            <Button
              title={
                validation.code === 'GOAL_ALREADY_REACHED'
                  ? 'Meta 100% Atingida!'
                  : validation.code === 'INSUFFICIENT_BALANCE'
                  ? 'Saldo Insuficiente para Doar'
                  : parsedAmount > 0
                  ? `Doar ${formatCurrency(parsedAmount)} Agora`
                  : 'Informe um valor para doar'
              }
              variant="primary"
              size="lg"
              leftIcon="heart"
              disabled={!validation.success}
              onPress={handleDonate}
            />
          </Card>

          {/* 5. Atualizações & Transparência da Instituição */}
          <View style={styles.updatesSection}>
            <View style={styles.updatesHeaderRow}>
              <View>
                <Text style={styles.updatesSectionTitle}>
                  Transparência & Atualizações
                </Text>
                <Text style={styles.updatesSectionSubtitle}>
                  Acompanhe como a instituição está aplicando cada doação
                </Text>
              </View>
              <Badge
                label={`${campaign.updates.length} registros`}
                variant="secondary"
              />
            </View>

            {/* Banner de Resumo de Transparência */}
            <Card variant="filled" padding="md" style={styles.transparencyBanner}>
              <View style={styles.transparencyRow}>
                <View style={styles.shieldIconBox}>
                  <Ionicons
                    name="shield-checkmark"
                    size={24}
                    color={colors.success}
                  />
                </View>
                <View style={styles.transparencyInfo}>
                  <Text style={styles.transparencyTitle}>
                    {totalAccountedFor > 0
                      ? 'Prestação de Contas Verificada'
                      : 'Transparência da Instituição'}
                  </Text>
                  <Text style={styles.transparencyDesc}>
                    {totalAccountedFor > 0
                      ? `Já foram comprovados ${formatCurrency(totalAccountedFor)} em notas fiscais, compras de insumos e entregas diretas.`
                      : 'A instituição publica comprovantes e fotos de cada etapa concluída.'}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Linha do Tempo de Atualizações */}
            <View style={styles.timelineContainer}>
              {campaign.updates.map((update, index) => {
                const isLast = index === campaign.updates.length - 1;
                return (
                  <View key={update.id} style={styles.timelineItem}>
                    {/* Coluna lateral da linha do tempo */}
                    <View style={styles.timelineLeftColumn}>
                      <View style={styles.timelineDot}>
                        <Ionicons
                          name="checkmark"
                          size={12}
                          color={colors.textInverse}
                        />
                      </View>
                      {!isLast && <View style={styles.timelineLine} />}
                    </View>

                    {/* Conteúdo da Atualização */}
                    <Card
                      variant="outlined"
                      padding="md"
                      style={styles.updateCard}
                    >
                      <View style={styles.updateTopMeta}>
                        <Badge label={update.type} variant="primary" />
                        <Text style={styles.updateDate}>{update.date}</Text>
                      </View>

                      <Text style={styles.updateTitle}>{update.title}</Text>
                      <Text style={styles.updateDescription}>
                        {update.description}
                      </Text>

                      {update.imageUri && (
                        <Image
                          source={{ uri: update.imageUri }}
                          style={styles.updateImage}
                        />
                      )}

                      {(update.amountSpent || update.receiptCode) && (
                        <View style={styles.receiptBox}>
                          {update.amountSpent && (
                            <View style={styles.receiptItem}>
                              <Ionicons
                                name="cash-outline"
                                size={15}
                                color={colors.success}
                              />
                              <Text style={styles.receiptAmountText}>
                                Aplicado: {formatCurrency(update.amountSpent)}
                              </Text>
                            </View>
                          )}

                          {update.receiptCode && (
                            <View style={styles.receiptItem}>
                              <Ionicons
                                name="document-text-outline"
                                size={15}
                                color={colors.primary}
                              />
                              <Text style={styles.receiptCodeText}>
                                {update.receiptCode}
                              </Text>
                            </View>
                          )}
                        </View>
                      )}
                    </Card>
                  </View>
                );
              })}

              {campaign.updates.length === 0 && (
                <Card variant="outlined" padding="md" style={styles.updateCard}>
                  <Text style={styles.updateDescription}>
                    Esta campanha ainda não possui atualizações ou prestações de
                    contas públicas.
                  </Text>
                </Card>
              )}
            </View>
          </View>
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
    marginRight: spacing.xs,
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
    marginHorizontal: 4,
  },
  breadcrumbCurrent: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    flexShrink: 1,
  },
  quickInstitutionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    paddingHorizontal: spacing.xs,
    height: 36,
    borderRadius: radius.full,
  },
  quickInstitutionPillText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginLeft: 4,
  },
  heroImageContainer: {
    position: 'relative',
    width: '100%',
    height: 215,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: radius.xl,
  },
  heroRightActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  heroBottomBadges: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  mlXs: {
    marginLeft: spacing.xs,
  },
  bodyContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  campaignTitle: {
    ...typography.h1,
    fontSize: 22,
    lineHeight: 30,
    marginBottom: spacing.md,
  },
  organizerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  organizerInfo: {
    flex: 1,
    marginLeft: spacing.sm,
    marginRight: spacing.xs,
  },
  organizerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  organizerName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  viewInstitutionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  viewInstitutionBtnText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginRight: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  locationText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  descriptionSection: {
    marginBottom: spacing.md,
  },
  sectionLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.6,
    marginBottom: spacing.xxs,
  },
  descriptionText: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  progressCard: {
    marginBottom: spacing.lg,
  },
  amountsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
  },
  raisedCaption: {
    ...typography.caption,
    color: colors.textMuted,
  },
  raisedBigValue: {
    ...typography.display,
    fontSize: 26,
    color: colors.primary,
    lineHeight: 32,
  },
  goalRight: {
    alignItems: 'flex-end',
  },
  goalCaption: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  progressBarTrack: {
    width: '100%',
    height: 10,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    ...typography.bodySmall,
    marginLeft: 6,
    color: colors.textSecondary,
  },
  statBold: {
    fontWeight: '700',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  quickDonateTitle: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  walletInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  walletInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletInfoLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 6,
  },
  walletInfoValue: {
    fontWeight: '700',
    color: colors.text,
  },
  topUpLinkBtn: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  topUpLinkText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  quickAmountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  amountPill: {
    flex: 1,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  amountPillExceeds: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceSecondary,
    opacity: 0.65,
  },
  amountPillText: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  amountPillTextActive: {
    color: colors.primary,
  },
  amountPillTextExceeds: {
    color: colors.textMuted,
  },
  customAmountInput: {
    marginBottom: spacing.sm,
  },
  updatesSection: {
    marginTop: spacing.xs,
  },
  updatesHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  updatesSectionTitle: {
    ...typography.h2,
  },
  updatesSectionSubtitle: {
    ...typography.bodySmall,
    marginTop: 2,
  },
  transparencyBanner: {
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: colors.success,
    marginBottom: spacing.md,
  },
  transparencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shieldIconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  transparencyInfo: {
    flex: 1,
  },
  transparencyTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
  transparencyDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  timelineContainer: {
    marginTop: spacing.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  timelineLeftColumn: {
    width: 28,
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  timelineDot: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.primaryLight,
    marginVertical: 4,
  },
  updateCard: {
    flex: 1,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  updateTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  updateDate: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  updateTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  updateDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  updateImage: {
    width: '100%',
    height: 150,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    resizeMode: 'cover',
  },
  receiptBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.divider,
    gap: spacing.xs,
  },
  receiptItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptAmountText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.success,
    marginLeft: 4,
  },
  receiptCodeText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 4,
  },
});

