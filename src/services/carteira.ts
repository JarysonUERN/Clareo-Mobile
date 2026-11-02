import type { Deposito, Doacao } from '../types/models';
import { generateId, getDepositos, getDoacoes, saveDepositos } from './storage';

/**
 * Carteira local do doador (sem gateway de pagamento por enquanto).
 * Adaptado da lógica do CampaignContext da v1 (autoria: GabrielHR0) para a
 * arquitetura de services + AsyncStorage.
 *
 * TODO(backend): substituir por endpoint real de carteira/recargas.
 */

export const MIN_DEPOSITO = 10;
export const MAX_DEPOSITO = 5000;

export type ErroDeposito = 'invalido' | 'minimo' | 'maximo';

/** Saldo = depósitos − doações efetivadas (canceladas não debitam). */
export function calcularSaldo(doacoes: Doacao[], depositos: Deposito[]): number {
  const totalDepositado = depositos.reduce((acc, d) => acc + d.valor, 0);
  const totalDoado = doacoes
    .filter((d) => d.status !== 'cancelada')
    .reduce((acc, d) => acc + d.valor, 0);
  return Math.max(0, totalDepositado - totalDoado);
}

export function validarDeposito(valor: number): ErroDeposito | null {
  if (!Number.isFinite(valor) || valor <= 0) return 'invalido';
  if (valor < MIN_DEPOSITO) return 'minimo';
  if (valor > MAX_DEPOSITO) return 'maximo';
  return null;
}

export function gerarRecibo(prefixo: 'CLR' | 'DEP'): string {
  return `${prefixo}-${Math.floor(100000 + Math.random() * 900000)}`;
}

/** Registra uma recarga de saldo e a devolve. Lança Error com ErroDeposito. */
export async function depositar(
  valor: number,
  metodoPagamento: Deposito['metodoPagamento'],
): Promise<Deposito> {
  const erro = validarDeposito(valor);
  if (erro) throw new Error(erro);

  const deposito: Deposito = {
    id: generateId(),
    valor,
    data: new Date().toISOString(),
    metodoPagamento,
    recibo: gerarRecibo('DEP'),
  };
  const depositos = await getDepositos();
  await saveDepositos([deposito, ...depositos]);
  return deposito;
}

export async function getResumoCarteira(): Promise<{
  saldo: number;
  totalDoado: number;
  totalDepositado: number;
  doacoes: Doacao[];
  depositos: Deposito[];
}> {
  const [doacoes, depositos] = await Promise.all([getDoacoes(), getDepositos()]);
  const totalDepositado = depositos.reduce((acc, d) => acc + d.valor, 0);
  const totalDoado = doacoes
    .filter((d) => d.status !== 'cancelada')
    .reduce((acc, d) => acc + d.valor, 0);
  return {
    saldo: calcularSaldo(doacoes, depositos),
    totalDoado,
    totalDepositado,
    doacoes,
    depositos,
  };
}
