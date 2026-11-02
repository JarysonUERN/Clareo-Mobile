import type { Campanha } from '../types/models';

/**
 * Categoria derivada do usuário CPF: quem tem ao menos uma vaquinha ativa
 * deixa de ser apenas "doador" e passa a ser também "beneficiário".
 * É sempre derivada das campanhas — nunca gravada na conta nem na sessão.
 */

/** Vaquinhas ativas (não encerradas) criadas por um usuário CPF. */
export function getVaquinhasDoUsuario(campanhas: Campanha[], usuarioId: string): Campanha[] {
  return campanhas.filter((c) => c.usuarioId === usuarioId && c.status !== 'encerrada');
}

/** true quando o usuário tem ao menos uma vaquinha ativa. */
export function isBeneficiario(campanhas: Campanha[], usuarioId?: string): boolean {
  if (!usuarioId) return false;
  return getVaquinhasDoUsuario(campanhas, usuarioId).length > 0;
}
