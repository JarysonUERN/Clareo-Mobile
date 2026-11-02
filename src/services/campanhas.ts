import type { Campanha, CampanhaCriador } from '../types/models';
import { getCampanhas, saveCampanhas } from './storage';

const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Criador da campanha com fallback para o campo legado `instituicao`. */
export function getCriador(campanha: Campanha): CampanhaCriador | undefined {
  if (campanha.criador) return campanha.criador;
  if (campanha.instituicao) {
    return { tipo: 'instituicao', ...campanha.instituicao };
  }
  return undefined;
}

export function getDiasRestantes(campanha: Campanha): number | null {
  if (campanha.dataFim) {
    const diff = new Date(campanha.dataFim).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / MS_POR_DIA));
  }
  return campanha.diasRestantes ?? null;
}

export async function getCampanhaById(id: string): Promise<Campanha | null> {
  const list = await getCampanhas();
  return list.find((c) => c.id === id) ?? null;
}

export async function upsertCampanha(campanha: Campanha): Promise<void> {
  const list = await getCampanhas();
  const index = list.findIndex((c) => c.id === campanha.id);
  if (index >= 0) list[index] = campanha;
  else list.unshift(campanha);
  await saveCampanhas(list);
}

export function siglaFromNome(nome: string): string {
  const initials = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  return (initials || '?').toUpperCase();
}
