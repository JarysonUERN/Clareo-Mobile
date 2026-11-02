import { fetchCampaignCatalog } from './publicApi';
import { mapCatalogoDaApi } from './publicMappers';
import { getCampanhas, saveCampanhas } from './storage';

/**
 * Sincronização do catálogo público da API com o storage local.
 * As telas continuam lendo do AsyncStorage (mocks/locais); a API apenas
 * substitui as entradas com prefixo `api-`. Se o backend estiver fora,
 * falha silenciosa e o app segue com o que já tem (fallback para mocks).
 */

export const API_ID_PREFIX = 'api-';

export async function sincronizarCampanhasDaApi(): Promise<boolean> {
  try {
    const catalogo = await fetchCampaignCatalog();
    const remotas = mapCatalogoDaApi(catalogo);

    const atuais = await getCampanhas();
    const locais = atuais.filter((c) => !c.id.startsWith(API_ID_PREFIX));

    // preserva contagens locais mais novas (catálogo pode estar defasado)
    const mescladas = remotas.map((remota) => {
      const anterior = atuais.find((c) => c.id === remota.id);
      if (!anterior) return remota;
      return {
        ...remota,
        valorArrecadado: Math.max(remota.valorArrecadado, anterior.valorArrecadado),
        qtdApoiadores: Math.max(remota.qtdApoiadores ?? 0, anterior.qtdApoiadores ?? 0),
      };
    });

    await saveCampanhas([...locais, ...mescladas]);
    return true;
  } catch {
    return false;
  }
}
