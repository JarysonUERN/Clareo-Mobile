import type { Campanha, Usuario } from '../types/models';

export const norm = (s?: string | null): string =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .trim();

export interface LocalPerfil {
  cidade: string;
  uf: string;
}

export function getLocalPerfil(usuario?: Usuario | null): LocalPerfil | null {
  if (!usuario) return null;
  let cidade = usuario.cidade?.trim() ?? '';
  let uf = usuario.uf?.trim() ?? '';

  const partes = cidade.split(' - ');
  if (partes.length >= 2) {
    cidade = partes[0].trim();
    if (!uf) uf = partes[partes.length - 1].trim();
  }

  if (!cidade) return null;
  return { cidade, uf };
}

export function isCampanhaLocal(campanha: Campanha, local: LocalPerfil): boolean {
  if (norm(campanha.cidade) !== norm(local.cidade)) return false;
  if (local.uf && campanha.uf) return norm(campanha.uf) === norm(local.uf);
  return true;
}
