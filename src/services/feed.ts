import type { PostFeed } from '../types/models';
import { generateId, getPosts as getPostsStorage, savePosts } from './storage';
import { POSTS_FEED_MOCK } from '../mocks/feed.mock';

/**
 * Feed social da comunidade (posts locais persistidos, seed do mock na
 * primeira leitura). TODO(backend): substituir por endpoint de feed.
 */

export async function getPostsFeed(): Promise<PostFeed[]> {
  const salvos = await getPostsStorage();
  if (salvos !== null) return salvos;
  await savePosts(POSTS_FEED_MOCK);
  return POSTS_FEED_MOCK;
}

export async function publicarPost(
  entrada: { autorNome: string; autorHandle: string; conteudo: string },
  postsAtuais: PostFeed[],
): Promise<PostFeed> {
  const post: PostFeed = {
    id: generateId(),
    autorNome: entrada.autorNome,
    autorHandle: entrada.autorHandle,
    categoria: 'Geral',
    tempo: 'agora',
    conteudo: entrada.conteudo,
    curtidas: 0,
    comentarios: 0,
  };
  await savePosts([post, ...postsAtuais]);
  return post;
}

export async function toggleCurtidaPost(
  postId: string,
  postsAtuais: PostFeed[],
): Promise<PostFeed[]> {
  const posts = postsAtuais.map((p) =>
    p.id === postId
      ? { ...p, curtido: !p.curtido, curtidas: p.curtidas + (p.curtido ? -1 : 1) }
      : p,
  );
  await savePosts(posts);
  return posts;
}
