import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  CirclePlus,
  CreditCard,
  Heart,
  ReceiptText,
  Search,
  Wallet,
  X,
  Zap,
} from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import FormField from '../components/FormField';
import ChipFilterRow from '../components/ChipFilterRow';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, cardShadow } from '../theme';
import type { Campanha, Deposito, Doacao, StatusDoacao } from '../types/models';
import { getCampanhas } from '../services/storage';
import {
  depositar,
  getResumoCarteira,
  MAX_DEPOSITO,
  MIN_DEPOSITO,
  validarDeposito,
} from '../services/carteira';
import {
  formatCurrencyBRL,
  formatDateBR,
  formatTimeBR,
  maskCurrencyBRInput,
  parseCurrencyBR,
} from '../services/formatters';
import type { RootStackParamList } from '../navigation/types';

/**
 * Histórico financeiro do doador: carteira, recargas e transações.
 * Adaptado da DonationHistoryScreen da v1 (autoria: GabrielHR0) para a
 * arquitetura local (services + AsyncStorage).
 */

const STATUS_LABELS: Record<StatusDoacao, string> = {
  concluida: 'Concluída',
  pendente: 'Pendente',
  cancelada: 'Cancelada',
};

const FILTROS = [
  { key: 'todas', label: 'Todas' },
  { key: 'doacoes', label: 'Doações' },
  { key: 'depositos', label: 'Depósitos' },
];

const VALORES_RAPIDOS = [25, 50, 100, 200];

type ItemTransacao =
  | { kind: 'doacao'; data: string; doacao: Doacao; campanha?: Campanha }
  | { kind: 'deposito'; data: string; deposito: Deposito };

const ERRO_DEPOSITO_MSG = {
  invalido: 'Informe um valor válido.',
  minimo: `O valor mínimo para recarga é ${formatCurrencyBRL(MIN_DEPOSITO)}.`,
  maximo: `O valor máximo para recarga é ${formatCurrencyBRL(MAX_DEPOSITO)}.`,
} as const;

export default function HistoricoTransacoesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [saldo, setSaldo] = useState(0);
  const [totalDoado, setTotalDoado] = useState(0);
  const [totalDepositado, setTotalDepositado] = useState(0);
  const [itens, setItens] = useState<ItemTransacao[]>([]);

  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const [modalAberto, setModalAberto] = useState(false);
  const [valorRecarga, setValorRecarga] = useState(maskCurrencyBRInput('5000'));
  const [metodoRecarga, setMetodoRecarga] = useState<Deposito['metodoPagamento']>('PIX');
  const [salvando, setSalvando] = useState(false);

  const load = useCallback(async () => {
    const [resumo, campanhas] = await Promise.all([getResumoCarteira(), getCampanhas()]);
    setSaldo(resumo.saldo);
    setTotalDoado(resumo.totalDoado);
    setTotalDepositado(resumo.totalDepositado);

    const campanhaPorId = new Map(campanhas.map((c) => [c.id, c]));
    const merged: ItemTransacao[] = [
      ...resumo.doacoes.map((doacao) => ({
        kind: 'doacao' as const,
        data: doacao.data,
        doacao,
        campanha: campanhaPorId.get(doacao.campanhaId),
      })),
      ...resumo.depositos.map((deposito) => ({
        kind: 'deposito' as const,
        data: deposito.data,
        deposito,
      })),
    ];
    merged.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
    setItens(merged);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const itensFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return itens.filter((item) => {
      if (filtro === 'doacoes' && item.kind !== 'doacao') return false;
      if (filtro === 'depositos' && item.kind !== 'deposito') return false;
      if (!termo) return true;
      const texto =
        item.kind === 'doacao'
          ? `${item.campanha?.titulo ?? 'Campanha'} ${item.doacao.recibo ?? ''} ${formatDateBR(item.data)}`
          : `Recarga de Saldo na Carteira ${item.deposito.recibo} ${formatDateBR(item.data)}`;
      return texto.toLowerCase().includes(termo);
    });
  }, [itens, busca, filtro]);

  const valorNumerico = parseCurrencyBR(valorRecarga);
  const erroRecarga = validarDeposito(valorNumerico);

  const handleConfirmarRecarga = useCallback(async () => {
    if (erroRecarga || salvando) return;
    setSalvando(true);
    try {
      const deposito = await depositar(valorNumerico, metodoRecarga);
      setModalAberto(false);
      await load();
      Alert.alert(
        'Recarga realizada',
        `${formatCurrencyBRL(deposito.valor)} adicionados à carteira.\nRecibo: ${deposito.recibo}`,
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível concluir a recarga. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }, [erroRecarga, salvando, valorNumerico, metodoRecarga, load]);

  const handleVerComprovante = useCallback((item: ItemTransacao) => {
    const linhas =
      item.kind === 'doacao'
        ? [
            `Doação para ${item.campanha?.titulo ?? 'campanha'}`,
            `Valor: ${formatCurrencyBRL(item.doacao.valor)}`,
            `Data: ${formatDateBR(item.data)} ${formatTimeBR(item.data)}`,
            `Método: ${item.doacao.metodoPagamento ?? '—'}`,
            `Recibo: ${item.doacao.recibo ?? '—'}`,
          ]
        : [
            'Recarga de Saldo na Carteira',
            `Valor: ${formatCurrencyBRL(item.deposito.valor)}`,
            `Data: ${formatDateBR(item.data)} ${formatTimeBR(item.data)}`,
            `Método: ${item.deposito.metodoPagamento}`,
            `Recibo: ${item.deposito.recibo}`,
          ];
    Alert.alert('Comprovante', linhas.join('\n'));
  }, []);

  return (
    <ScreenScaffold bottomNavActive="perfil">
      <BackTitle title="Histórico" />

      <View style={styles.walletCard}>
        <View style={styles.walletHeader}>
          <Wallet size={20} color={colors.white} />
          <Text style={styles.walletLabel}>Saldo da Carteira</Text>
        </View>
        <Text style={styles.walletValor}>{formatCurrencyBRL(saldo)}</Text>
        <TouchableOpacity
          style={styles.recarregarButton}
          activeOpacity={0.85}
          onPress={() => setModalAberto(true)}
          accessibilityLabel="Recarregar saldo"
          accessibilityRole="button"
        >
          <CirclePlus size={16} color={colors.navy} />
          <Text style={styles.recarregarTexto}>Recarregar saldo</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.totaisRow}>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Doações</Text>
          <Text style={styles.totalValor}>{formatCurrencyBRL(totalDoado)}</Text>
        </View>
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Depositado</Text>
          <Text style={styles.totalValor}>{formatCurrencyBRL(totalDepositado)}</Text>
        </View>
      </View>

      <FormField
        label="Buscar"
        value={busca}
        onChangeText={setBusca}
        placeholder="Campanha, recibo ou data"
        icon={Search}
      />
      <ChipFilterRow options={FILTROS} value={filtro} onChange={setFiltro} />

      <Text style={styles.listaTitulo}>Transações realizadas ({itensFiltrados.length})</Text>
      {itensFiltrados.length === 0 ? (
        <View style={styles.emptyCard}>
          <EmptyState icon={ReceiptText} message="Nenhuma transação encontrada" />
        </View>
      ) : (
        itensFiltrados.map((item) => {
          const isDoacao = item.kind === 'doacao';
          const valor = isDoacao ? item.doacao.valor : item.deposito.valor;
          const metodo = isDoacao
            ? (item.doacao.metodoPagamento ?? '—')
            : item.deposito.metodoPagamento;
          const recibo = isDoacao ? item.doacao.recibo : item.deposito.recibo;
          const statusLabel = isDoacao
            ? STATUS_LABELS[item.doacao.status]
            : 'Concluída';
          const campanha = isDoacao ? item.campanha : undefined;

          return (
            <TouchableOpacity
              key={isDoacao ? item.doacao.id : item.deposito.id}
              style={styles.transacaoCard}
              activeOpacity={campanha ? 0.8 : 1}
              onPress={
                campanha
                  ? () => navigation.navigate('CampanhaDetalhe', { campanhaId: campanha.id })
                  : undefined
              }
              accessibilityRole={campanha ? 'button' : undefined}
            >
              <View style={styles.transacaoHeader}>
                <View
                  style={[
                    styles.transacaoIcon,
                    !isDoacao && styles.transacaoIconDeposito,
                  ]}
                >
                  {isDoacao ? (
                    <Heart size={16} color={colors.navy} fill={colors.navy} />
                  ) : (
                    <CirclePlus size={16} color={colors.badgeStatusText} />
                  )}
                </View>
                <View style={styles.transacaoInfo}>
                  <Text style={styles.transacaoTitulo} numberOfLines={1}>
                    {isDoacao
                      ? (campanha?.titulo ?? 'Campanha')
                      : 'Recarga de Saldo na Carteira'}
                  </Text>
                  <Text style={styles.transacaoData}>
                    {formatDateBR(item.data)} • {formatTimeBR(item.data)} • via {metodo}
                  </Text>
                </View>
                <View style={styles.transacaoValores}>
                  <Text
                    style={[
                      styles.transacaoValor,
                      !isDoacao && styles.transacaoValorDeposito,
                    ]}
                  >
                    {isDoacao ? '−' : '+'} {formatCurrencyBRL(valor)}
                  </Text>
                  <Badge label={statusLabel} variant="status" />
                </View>
              </View>
              {recibo ? (
                <TouchableOpacity
                  style={styles.reciboFooter}
                  activeOpacity={0.75}
                  onPress={() => handleVerComprovante(item)}
                  accessibilityLabel="Ver comprovante"
                  accessibilityRole="button"
                >
                  <ReceiptText size={13} color={colors.textSecondary} />
                  <Text style={styles.reciboTexto}>Recibo: {recibo}</Text>
                  <Text style={styles.reciboLink}>Ver comprovante ›</Text>
                </TouchableOpacity>
              ) : null}
            </TouchableOpacity>
          );
        })
      )}

      <Modal
        visible={modalAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setModalAberto(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Recarregar saldo</Text>
              <TouchableOpacity
                onPress={() => setModalAberto(false)}
                accessibilityLabel="Fechar"
                accessibilityRole="button"
                hitSlop={8}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.quickRow}>
              {VALORES_RAPIDOS.map((valor) => (
                <TouchableOpacity
                  key={valor}
                  style={styles.quickChip}
                  activeOpacity={0.8}
                  onPress={() => setValorRecarga(maskCurrencyBRInput(String(valor * 100)))}
                  accessibilityLabel={`Recarregar ${formatCurrencyBRL(valor)}`}
                  accessibilityRole="button"
                >
                  <Text style={styles.quickChipTexto}>{formatCurrencyBRL(valor)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <FormField
              label="Valor"
              value={valorRecarga}
              onChangeText={(t) => setValorRecarga(maskCurrencyBRInput(t))}
              placeholder="R$ 0,00"
              keyboardType="number-pad"
              error={valorRecarga && erroRecarga ? ERRO_DEPOSITO_MSG[erroRecarga] : undefined}
            />

            <Text style={styles.metodoLabel}>Método de pagamento</Text>
            <View style={styles.metodoRow}>
              {(
                [
                  { key: 'PIX', label: 'PIX', Icon: Zap },
                  { key: 'Cartão de Crédito', label: 'Cartão', Icon: CreditCard },
                ] as const
              ).map(({ key, label, Icon }) => {
                const ativo = metodoRecarga === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.metodoChip, ativo && styles.metodoChipAtivo]}
                    activeOpacity={0.8}
                    onPress={() => setMetodoRecarga(key)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativo }}
                  >
                    <Icon size={16} color={ativo ? colors.white : colors.navy} />
                    <Text style={[styles.metodoTexto, ativo && styles.metodoTextoAtivo]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <PrimaryButton
              title={salvando ? 'Processando…' : 'Confirmar recarga'}
              icon={Wallet}
              onPress={handleConfirmarRecarga}
              disabled={!!erroRecarga || salvando}
            />
          </View>
        </View>
      </Modal>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  walletCard: {
    backgroundColor: colors.navy,
    borderRadius: radius.card,
    padding: 18,
    gap: 8,
  },
  walletHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  walletLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.highlight,
  },
  walletValor: {
    fontSize: 30,
    fontWeight: '700',
    color: colors.white,
  },
  recarregarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
    marginTop: 4,
  },
  recarregarTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  totaisRow: {
    flexDirection: 'row',
    gap: 12,
  },
  totalCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 4,
    ...cardShadow,
  },
  totalLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  totalValor: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  listaTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    ...cardShadow,
  },
  transacaoCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 10,
    ...cardShadow,
  },
  transacaoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  transacaoIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transacaoIconDeposito: {
    backgroundColor: colors.badgeStatusBg,
  },
  transacaoInfo: {
    flex: 1,
    gap: 2,
  },
  transacaoTitulo: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  transacaoData: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  transacaoValores: {
    alignItems: 'flex-end',
    gap: 4,
  },
  transacaoValor: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  transacaoValorDeposito: {
    color: colors.badgeStatusText,
  },
  reciboFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  reciboTexto: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
  },
  reciboLink: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.link,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickChip: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.pill,
    paddingVertical: 8,
  },
  quickChipTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.navy,
  },
  metodoLabel: {
    fontSize: 14,
    color: colors.navy,
  },
  metodoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metodoChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingVertical: 10,
    backgroundColor: colors.card,
  },
  metodoChipAtivo: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  metodoTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  metodoTextoAtivo: {
    color: colors.white,
  },
});
