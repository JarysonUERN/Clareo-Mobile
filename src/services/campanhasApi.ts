import type { Campanha } from '../types/models';
import { fetchCampaignCatalog, fetchCampaignPage, fetchInstitutionFeed } from './publicApi';
import { mapAtualizacoesDaApi, mapCampanhaDaApi, mapCatalogoDaApi } from './publicMappers';
import { getCampanhas, saveCampanhas } from './storage';

/**
 * Sincronização do catálogo público da API com o storage local.
 * As telas continuam lendo do AsyncStorage (mocks/locais); a API apenas
 * substitui as entradas com prefixo `api-`. Se o backend estiver fora,
 * falha silenciosa e o app segue com o que já tem (fallback para mocks).
 */

export const API_ID_PREFIX = 'api-';
const MOCK_ID_PREFIX = 'mock-';
const SYNC_TTL_MS = 15_000;

let ultimaSincronizacao = 0;
let sincronizacaoEmAndamento: Promise<boolean> | null = null;

export function sincronizarCampanhasDaApi(): Promise<boolean> {
  if (sincronizacaoEmAndamento) return sincronizacaoEmAndamento;
  if (Date.now() - ultimaSincronizacao < SYNC_TTL_MS) return Promise.resolve(true);

  sincronizacaoEmAndamento = executarSincronizacao().finally(() => {
    sincronizacaoEmAndamento = null;
  });

  return sincronizacaoEmAndamento;
}

async function executarSincronizacao(): Promise<boolean> {
  try {
    const catalogo = await fetchCampaignCatalog();
    const remotas = mapCatalogoDaApi(catalogo);
    if (remotas.length === 0) return false;

    const atuais = await getCampanhas();
    // A API vira a fonte principal: remove mocks e espelhos antigos, mas
    // preserva campanhas criadas localmente pelo usuário no app.
    const locais = atuais.filter(
      (c) => !c.id.startsWith(API_ID_PREFIX) && !c.id.startsWith(MOCK_ID_PREFIX),
    );

    // preserva contagens locais mais novas (catálogo pode estar defasado)
    // e a linha do tempo já sincronizada pelo detalhe
    const mescladas = remotas.map((remota) => {
      const anterior = atuais.find((c) => c.id === remota.id);
      if (!anterior) return remota;
      return {
        ...remota,
        valorArrecadado: Math.max(remota.valorArrecadado, anterior.valorArrecadado),
        qtdApoiadores: Math.max(remota.qtdApoiadores ?? 0, anterior.qtdApoiadores ?? 0),
        atualizacoes: anterior.atualizacoes,
      };
    });

    await saveCampanhas([...locais, ...mescladas]);
    ultimaSincronizacao = Date.now();
    return true;
  } catch {
    return false;
  }
}

/**
 * Sincroniza o detalhe de uma campanha vinda da API (resumo financeiro +
 * linha do tempo de transparência). Só se aplica a campanhas `api-*` cuja
 * instituição tem slug; demais casos e falhas são ignorados silenciosamente.
 */
export async function sincronizarDetalheDaCampanha(campanha: Campanha): Promise<boolean> {
  const slug = campanha.criador?.slug;
  if (!slug || !campanha.id.startsWith(API_ID_PREFIX)) return false;

  try {
    const apiId = campanha.id.slice(API_ID_PREFIX.length);
    const [page, feed] = await Promise.all([
      fetchCampaignPage(slug, apiId),
      fetchInstitutionFeed(slug, apiId),
    ]);

    const remota = mapCampanhaDaApi(page.campaign, page.institution, page.summary);
    const atualizacoes = mapAtualizacoesDaApi(page, feed.posts);

    const atuais = await getCampanhas();
    const index = atuais.findIndex((c) => c.id === campanha.id);
    if (index < 0) return false;

    atuais[index] = {
      ...remota,
      valorArrecadado: Math.max(remota.valorArrecadado, atuais[index].valorArrecadado),
      qtdApoiadores: Math.max(remota.qtdApoiadores ?? 0, atuais[index].qtdApoiadores ?? 0),
      atualizacoes,
    };
    await saveCampanhas(atuais);
    return true;
  } catch {
    return false;
  }
}
