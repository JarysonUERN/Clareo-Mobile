import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  Header,
  Card,
  Badge,
  Input,
  Button,
} from '../../components';
import { colors, spacing, typography, radius, shadows } from '../../theme';
import { MainTabParamList } from '../../types/navigation';
import {
  useCampaigns,
  MIN_DEPOSIT_AMOUNT,
  MAX_DEPOSIT_AMOUNT,
} from '../../contexts/CampaignContext';
import { formatCurrency } from '../../data/campaigns';

type Props = BottomTabScreenProps<MainTabParamList, 'DonationHistory'>;

type TransactionFilter = 'Todas' | 'Doações' | 'Depósitos';
type RechargeMethod = 'PIX' | 'Cartão de Crédito';

const QUICK_RECHARGE_AMOUNTS = [25, 50, 100, 200];

export function DonationHistoryScreen({ navigation }: Props) {
  const {
    transactions,
    walletBalance,
    totalDonated,
    totalDeposited,
    validateDeposit,
    depositToWallet,
  } = useCampaigns();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilter>('Todas');

  // Minimalist Recharge Modal state
  const [isRechargeOpen, setIsRechargeOpen] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState<string>('50');
  const [rechargeMethod, setRechargeMethod] = useState<RechargeMethod>('PIX');

  const parsedRechargeAmount = Number(rechargeAmount.replace(',', '.'));
  const depositValidation = validateDeposit(parsedRechargeAmount);

  const handleRechargeTextChange = (text: string) => {
    const sanitized = text.replace(/[^0-9.,]/g, '');
    setRechargeAmount(sanitized);
  };

  const donationsCount = useMemo(
    () => transactions.filter((tx) => tx.type === 'donation').length,
    [transactions]
  );

  const depositsCount = useMemo(
    () => transactions.filter((tx) => tx.type === 'deposit').length,
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesType =
        selectedFilter === 'Todas'
          ? true
          : selectedFilter === 'Doações'
          ? tx.type === 'donation'
          : tx.type === 'deposit';

      const matchesSearch =
        !q ||
        tx.campaignTitle.toLowerCase().includes(q) ||
        tx.institutionName.toLowerCase().includes(q) ||
        tx.date.includes(q) ||
        tx.receiptCode.toLowerCase().includes(q);

      return matchesType && matchesSearch;
    });
  }, [transactions, searchQuery, selectedFilter]);

  const handleConfirmRecharge = () => {
    const result = depositToWallet(parsedRechargeAmount, rechargeMethod);
    if (!result.success) {
      Alert.alert('Recarga não permitida', result.message);
      return;
    }

    setIsRechargeOpen(false);
    Alert.alert('Saldo Recarregado! ✨', result.message);
  };

  return (
    <ScreenContainer edges={['left', 'right']}>
      <Header
        title="Carteira & Histórico"
        subtitle="Gerencie seu saldo e acompanhe suas doações e transações"
      />

      {/* 1. Card Principal: Valor Atual da Carteira + Botão Pequeno "Recarregar Saldo" */}
      <Card variant="elevated" padding="md" style={styles.walletMainCard}>
        <View style={styles.walletTitleRow}>
          <View style={styles.walletIconBadge}>
            <Ionicons name="wallet-outline" size={20} color={colors.primary} />
          </View>
          <Text style={styles.walletLabel}>Saldo atual da carteira</Text>
        </View>

        <Text style={styles.walletBigBalance}>
          {formatCurrency(walletBalance)}
        </Text>
        <Text style={styles.walletHelperText}>
          Disponível para doações instantâneas nas campanhas
        </Text>

        <TouchableOpacity
          style={styles.smallRechargeBtn}
          activeOpacity={0.8}
          onPress={() => setIsRechargeOpen(true)}
        >
          <Ionicons name="add-circle" size={16} color={colors.textInverse} />
          <Text style={styles.smallRechargeBtnText}>Recarregar Saldo</Text>
        </TouchableOpacity>
      </Card>

      {/* 2. Dois Cards Menores Abaixo: Total de Doações & Total Depositado */}
      <View style={styles.subCardsRow}>
        <Card variant="elevated" padding="sm" style={styles.subCard}>
          <View style={styles.subCardHeader}>
            <View
              style={[
                styles.subCardIcon,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="heart-outline"
                size={16}
                color={colors.primary}
              />
            </View>
            <Text style={styles.subCardLabel}>Total de Doações</Text>
          </View>
          <Text style={[styles.subCardValue, { color: colors.primary }]}>
            {formatCurrency(totalDonated)}
          </Text>
          <Text style={styles.subCardMeta}>
            {donationsCount} {donationsCount === 1 ? 'doação' : 'doações'} realizadas
          </Text>
        </Card>

        <Card variant="elevated" padding="sm" style={styles.subCard}>
          <View style={styles.subCardHeader}>
            <View
              style={[
                styles.subCardIcon,
                { backgroundColor: colors.successSoft },
              ]}
            >
              <Ionicons
                name="arrow-down-circle-outline"
                size={16}
                color={colors.success}
              />
            </View>
            <Text style={styles.subCardLabel}>Total Depositado</Text>
          </View>
          <Text style={[styles.subCardValue, { color: colors.success }]}>
            {formatCurrency(totalDeposited)}
          </Text>
          <Text style={styles.subCardMeta}>
            {depositsCount} {depositsCount === 1 ? 'recarga' : 'recargas'} na carteira
          </Text>
        </Card>
      </View>

      {/* Busca e Filtros de Tipo de Transação */}
      <Input
        placeholder="Buscar por campanha, instituição, data ou recibo..."
        leftIcon="search-outline"
        rightIcon={searchQuery ? 'close-circle' : undefined}
        onRightIconPress={searchQuery ? () => setSearchQuery('') : undefined}
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={styles.searchInput}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {(['Todas', 'Doações', 'Depósitos'] as TransactionFilter[]).map(
          (filterItem) => {
            const isSelected = selectedFilter === filterItem;
            return (
              <TouchableOpacity
                key={filterItem}
                activeOpacity={0.75}
                onPress={() => setSelectedFilter(filterItem)}
                style={[
                  styles.methodChip,
                  isSelected && styles.methodChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.methodChipText,
                    isSelected && styles.methodChipTextActive,
                  ]}
                >
                  {filterItem}
                </Text>
              </TouchableOpacity>
            );
          }
        )}
      </ScrollView>

      {/* Listagem de Transações */}
      <Text style={styles.sectionTitle}>
        Transações Realizadas ({filteredTransactions.length})
      </Text>

      {filteredTransactions.length === 0 ? (
        <Card variant="outlined" padding="xl" style={styles.emptyCard}>
          <Ionicons
            name="receipt-outline"
            size={38}
            color={colors.textMuted}
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Nenhuma transação encontrada</Text>
          <Text style={styles.emptySubtitle}>
            Não encontramos registros para o filtro selecionado.
          </Text>
        </Card>
      ) : (
        filteredTransactions.map((tx) => {
          const isDeposit = tx.type === 'deposit';

          return (
            <Card
              key={tx.id}
              variant="elevated"
              padding="md"
              style={styles.transactionCard}
            >
              {/* Topo do Card: Valor + Status + Data/Hora */}
              <View style={styles.txHeaderRow}>
                <View style={styles.txAmountRow}>
                  <View
                    style={[
                      styles.txIconCircle,
                      isDeposit && { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Ionicons
                      name={isDeposit ? 'add-circle' : 'heart'}
                      size={18}
                      color={isDeposit ? colors.primary : colors.success}
                    />
                  </View>
                  <View>
                    <Text
                      style={[
                        styles.txAmountText,
                        isDeposit && { color: colors.success },
                      ]}
                    >
                      {isDeposit ? '+ ' : ''}
                      {formatCurrency(tx.amount)}
                    </Text>
                    <View style={styles.dateTimeRow}>
                      <Ionicons
                        name="calendar-outline"
                        size={13}
                        color={colors.textMuted}
                      />
                      <Text style={styles.dateTimeText}>
                        {tx.date} às {tx.time}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.txBadgesCol}>
                  <Badge
                    label={isDeposit ? 'Depósito' : tx.status}
                    variant={isDeposit ? 'primary' : 'success'}
                  />
                  <Text style={styles.paymentMethodText}>
                    via {tx.paymentMethod}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Detalhes: Instituição e Campanha Doada (ou Recarga) */}
              {isDeposit ? (
                <View style={styles.detailsBlock}>
                  <View style={styles.detailRow}>
                    <View style={styles.detailLabelCol}>
                      <Ionicons
                        name="wallet-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.detailLabel}>Operação:</Text>
                    </View>
                    <Text style={styles.detailValueText}>
                      {tx.campaignTitle}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.detailsBlock}>
                  {/* Instituição */}
                  <TouchableOpacity
                    style={styles.detailRow}
                    activeOpacity={0.75}
                    disabled={!tx.institutionSlug}
                    onPress={() => {
                      if (tx.institutionSlug) {
                        navigation.navigate('InstitutionProfile', {
                          institutionSlug: tx.institutionSlug,
                          fromCampaignId: tx.campaignId,
                        });
                      }
                    }}
                  >
                    <View style={styles.detailLabelCol}>
                      <Ionicons
                        name="business-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.detailLabel}>Instituição:</Text>
                    </View>
                    <View style={styles.detailValueRow}>
                      <Text style={styles.detailValueLink} numberOfLines={1}>
                        {tx.institutionName}
                      </Text>
                      {tx.institutionSlug && (
                        <Ionicons
                          name="chevron-forward"
                          size={14}
                          color={colors.primary}
                        />
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Campanha */}
                  <TouchableOpacity
                    style={styles.detailRow}
                    activeOpacity={0.75}
                    onPress={() =>
                      tx.campaignId &&
                      navigation.navigate('CampaignDetails', {
                        campaignId: tx.campaignId,
                      })
                    }
                  >
                    <View style={styles.detailLabelCol}>
                      <Ionicons
                        name="megaphone-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.detailLabel}>Campanha:</Text>
                    </View>
                    <View style={styles.detailValueRow}>
                      <Text style={styles.detailValueText} numberOfLines={2}>
                        {tx.campaignTitle}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={colors.textMuted}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              )}

              {/* Rodapé do Card: Código da Transação e Botão de Comprovante */}
              <View style={styles.txFooterRow}>
                <View style={styles.receiptCodeBadge}>
                  <Ionicons
                    name="document-text-outline"
                    size={14}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.receiptCodeText}>
                    Recibo: {tx.receiptCode}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.receiptBtn}
                  activeOpacity={0.75}
                  onPress={() =>
                    Alert.alert(
                      `Comprovante ${tx.receiptCode}`,
                      `Tipo: ${isDeposit ? 'Recarga de Saldo' : 'Doação'}\nValor: ${formatCurrency(
                        tx.amount
                      )}\nData: ${tx.date} às ${tx.time}\nMétodo: ${
                        tx.paymentMethod
                      }\nDestino: ${tx.institutionName}\nDescrição: ${
                        tx.campaignTitle
                      }\nStatus: ${tx.status}`
                    )
                  }
                >
                  <Text style={styles.receiptBtnText}>Ver Comprovante</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        })
      )}

      {/* Modal Minimalista de Recarga de Saldo */}
      <Modal
        visible={isRechargeOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRechargeOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Recarregar Saldo</Text>
              <TouchableOpacity
                onPress={() => setIsRechargeOpen(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>
              Escolha ou digite o valor (mín. {formatCurrency(MIN_DEPOSIT_AMOUNT)} • máx.{' '}
              {formatCurrency(MAX_DEPOSIT_AMOUNT)}):
            </Text>
            <View style={styles.quickAmountsRow}>
              {QUICK_RECHARGE_AMOUNTS.map((val) => {
                const isSelected = parsedRechargeAmount === val;
                return (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.quickAmountPill,
                      isSelected && styles.quickAmountPillActive,
                    ]}
                    onPress={() => setRechargeAmount(String(val))}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.quickAmountText,
                        isSelected && styles.quickAmountTextActive,
                      ]}
                    >
                      R$ {val}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Input
              label="Valor personalizado (R$)"
              placeholder="Ex: 50"
              keyboardType="numeric"
              leftIcon="cash-outline"
              value={rechargeAmount}
              onChangeText={handleRechargeTextChange}
              error={
                !depositValidation.success ? depositValidation.message : undefined
              }
              helperText={
                depositValidation.success
                  ? `Saldo após recarga: ${formatCurrency(
                      walletBalance + parsedRechargeAmount
                    )}`
                  : undefined
              }
              containerStyle={styles.modalInput}
            />

            <Text style={styles.modalLabel}>Forma de pagamento:</Text>
            <View style={styles.methodsSelectRow}>
              {(['PIX', 'Cartão de Crédito'] as RechargeMethod[]).map(
                (method) => {
                  const active = rechargeMethod === method;
                  return (
                    <TouchableOpacity
                      key={method}
                      style={[
                        styles.methodOptionBtn,
                        active && styles.methodOptionBtnActive,
                      ]}
                      onPress={() => setRechargeMethod(method)}
                      activeOpacity={0.75}
                    >
                      <Ionicons
                        name={
                          method === 'PIX' ? 'flash-outline' : 'card-outline'
                        }
                        size={16}
                        color={active ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.methodOptionText,
                          active && styles.methodOptionTextActive,
                        ]}
                      >
                        {method}
                      </Text>
                    </TouchableOpacity>
                  );
                }
              )}
            </View>

            <Button
              title={
                depositValidation.success
                  ? `Confirmar Recarga de ${formatCurrency(parsedRechargeAmount)}`
                  : 'Informe um valor válido'
              }
              variant="primary"
              size="md"
              leftIcon="checkmark-circle-outline"
              disabled={!depositValidation.success}
              onPress={handleConfirmRecharge}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  walletMainCard: {
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
  },
  walletTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  walletIconBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  walletLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  smallRechargeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  smallRechargeBtnText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
    marginLeft: 4,
  },
  walletBigBalance: {
    ...typography.display,
    fontSize: 30,
    color: colors.text,
    lineHeight: 36,
    marginTop: 2,
  },
  walletHelperText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  subCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  subCard: {
    flex: 1,
  },
  subCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  subCardIcon: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  subCardLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    flexShrink: 1,
  },
  subCardValue: {
    ...typography.h3,
    fontWeight: '700',
  },
  subCardMeta: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  searchInput: {
    marginBottom: spacing.xs,
  },
  filtersRow: {
    paddingVertical: spacing.xs,
    marginBottom: spacing.sm,
  },
  methodChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.xs,
  },
  methodChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  methodChipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  methodChipTextActive: {
    color: colors.textInverse,
    fontWeight: '700',
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  transactionCard: {
    marginBottom: spacing.md,
  },
  txHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  txAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txIconCircle: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  txAmountText: {
    ...typography.h2,
    color: colors.text,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  dateTimeText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
    fontWeight: '600',
  },
  txBadgesCol: {
    alignItems: 'flex-end',
  },
  paymentMethodText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  detailsBlock: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  detailLabelCol: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  detailLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
    marginLeft: 5,
  },
  detailValueRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  detailValueLink: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.primary,
    marginRight: 4,
    flexShrink: 1,
    textAlign: 'right',
  },
  detailValueText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.text,
    marginRight: 4,
    flexShrink: 1,
    textAlign: 'right',
  },
  txFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  receiptCodeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptCodeText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  receiptBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  receiptBtnText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    ...typography.h3,
    marginBottom: 4,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    ...typography.h3,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  quickAmountsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  quickAmountPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  quickAmountPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  quickAmountText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  quickAmountTextActive: {
    color: colors.primary,
  },
  modalInput: {
    marginBottom: spacing.sm,
  },
  methodsSelectRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  methodOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: 6,
  },
  methodOptionBtnActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  methodOptionText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  methodOptionTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
});
