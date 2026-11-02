import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Campanha,
  ComentarioInstituicao,
  Deposito,
  Doacao,
  Instituicao,
  Notificacao,
  PostFeed,
  Sessao,
  Usuario,
} from '../types/models';

export const STORAGE_KEYS = {
  usuario: '@clareo:usuario',
  instituicao: '@clareo:instituicao',
  doacoes: '@clareo:doacoes',
  depositos: '@clareo:depositos',
  campanhas: '@clareo:campanhas',
  comentarios: '@clareo:comentarios',
  notificacoes: '@clareo:notificacoes',
  posts: '@clareo:posts',
  sessao: '@clareo:sessao',
} as const;

async function getJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function setJson(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const getUsuario = () => getJson<Usuario>(STORAGE_KEYS.usuario);

export const saveUsuario = (usuario: Usuario) => setJson(STORAGE_KEYS.usuario, usuario);

export function buildUsuario(partial: Partial<Usuario> = {}): Usuario {
  return {
    id: partial.id ?? generateId(),
    nomeCompleto: partial.nomeCompleto ?? '',
    email: partial.email ?? '',
    criadoEm: partial.criadoEm ?? new Date().toISOString(),
    ...partial,
  };
}

export const getInstituicao = () => getJson<Instituicao>(STORAGE_KEYS.instituicao);

export const saveInstituicao = (instituicao: Instituicao) =>
  setJson(STORAGE_KEYS.instituicao, instituicao);

export function buildInstituicao(partial: Partial<Instituicao> = {}): Instituicao {
  return {
    id: partial.id ?? generateId(),
    nome: partial.nome ?? '',
    criadoEm: partial.criadoEm ?? new Date().toISOString(),
    ...partial,
  };
}

export async function getDoacoes(): Promise<Doacao[]> {
  return (await getJson<Doacao[]>(STORAGE_KEYS.doacoes)) ?? [];
}

export const saveDoacoes = (doacoes: Doacao[]) => setJson(STORAGE_KEYS.doacoes, doacoes);

export async function getDepositos(): Promise<Deposito[]> {
  return (await getJson<Deposito[]>(STORAGE_KEYS.depositos)) ?? [];
}

export const saveDepositos = (depositos: Deposito[]) =>
  setJson(STORAGE_KEYS.depositos, depositos);

/** Comentários públicos por nome da instituição */
export async function getComentarios(): Promise<Record<string, ComentarioInstituicao[]>> {
  return (await getJson<Record<string, ComentarioInstituicao[]>>(STORAGE_KEYS.comentarios)) ?? {};
}

export const saveComentarios = (comentarios: Record<string, ComentarioInstituicao[]>) =>
  setJson(STORAGE_KEYS.comentarios, comentarios);

export async function getNotificacoes(): Promise<Notificacao[] | null> {
  return getJson<Notificacao[]>(STORAGE_KEYS.notificacoes);
}

export const saveNotificacoes = (notificacoes: Notificacao[]) =>
  setJson(STORAGE_KEYS.notificacoes, notificacoes);

export async function getPosts(): Promise<PostFeed[] | null> {
  return getJson<PostFeed[]>(STORAGE_KEYS.posts);
}

export const savePosts = (posts: PostFeed[]) => setJson(STORAGE_KEYS.posts, posts);

export async function getCampanhas(): Promise<Campanha[]> {
  return (await getJson<Campanha[]>(STORAGE_KEYS.campanhas)) ?? [];
}

export const saveCampanhas = (campanhas: Campanha[]) =>
  setJson(STORAGE_KEYS.campanhas, campanhas);

export const getSessao = () => getJson<Sessao>(STORAGE_KEYS.sessao);

export const saveSessao = (sessao: Sessao) => setJson(STORAGE_KEYS.sessao, sessao);

export function clearSessao(): Promise<void> {
  return AsyncStorage.removeItem(STORAGE_KEYS.sessao);
}

export function clearAllData(): Promise<void> {
  return AsyncStorage.multiRemove([
    STORAGE_KEYS.usuario,
    STORAGE_KEYS.instituicao,
    STORAGE_KEYS.doacoes,
    STORAGE_KEYS.depositos,
    STORAGE_KEYS.campanhas,
    STORAGE_KEYS.comentarios,
    STORAGE_KEYS.notificacoes,
    STORAGE_KEYS.posts,
    STORAGE_KEYS.sessao,
  ]);
}
