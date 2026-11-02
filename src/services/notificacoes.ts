import type { Notificacao } from '../types/models';
import { getNotificacoes as getNotificacoesStorage, saveNotificacoes } from './storage';
import { NOTIFICACOES_MOCK } from '../mocks/notificacoes.mock';

/**
 * Notificações in-app locais (seed do mock na primeira leitura).
 * TODO(backend): substituir por endpoint/push de notificações.
 */

export async function getNotificacoes(): Promise<Notificacao[]> {
  const salvas = await getNotificacoesStorage();
  if (salvas !== null) return salvas;
  await saveNotificacoes(NOTIFICACOES_MOCK);
  return NOTIFICACOES_MOCK;
}

export async function countNaoLidas(): Promise<number> {
  const notificacoes = await getNotificacoes();
  return notificacoes.filter((n) => !n.lida).length;
}

export async function marcarTodasComoLidas(): Promise<void> {
  const notificacoes = await getNotificacoes();
  await saveNotificacoes(notificacoes.map((n) => ({ ...n, lida: true })));
}
