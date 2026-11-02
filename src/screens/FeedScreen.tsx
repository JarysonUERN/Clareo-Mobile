import React, { useCallback, useState } from 'react';
import {
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Heart, Menu, MessageCircle, Send } from 'lucide-react-native';
import Badge from '../components/Badge';
import FormField from '../components/FormField';
import EmptyState from '../components/EmptyState';
import { colors, radius, cardShadow, exploreColors } from '../theme';
import type { PostFeed, Usuario } from '../types/models';
import { getUsuario } from '../services/storage';
import { getPostsFeed, publicarPost, toggleCurtidaPost } from '../services/feed';
import { useDrawer } from '../services/drawer';
import { showComingSoon } from '../services/feedback';

/**
 * Feed social da comunidade: posts de doadores, beneficiários e instituições.
 * Adaptado da HomeScreen da v1 (autoria: GabrielHR0) para a arquitetura local.
 */

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { abrir } = useDrawer();
  const [posts, setPosts] = useState<PostFeed[]>([]);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [novoPost, setNovoPost] = useState('');
  const [publicando, setPublicando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getPostsFeed(), getUsuario()]).then(([p, u]) => {
        if (!active) return;
        setPosts(p);
        setUsuario(u);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const handlePublicar = useCallback(async () => {
    const conteudo = novoPost.trim();
    if (!conteudo || publicando) return;
    setPublicando(true);
    try {
      const autorNome = usuario?.nomeCompleto?.trim() || 'Usuário Clareo';
      const primeiroNome = autorNome.split(/\s+/)[0]?.toLowerCase() ?? 'usuario';
      const post = await publicarPost(
        { autorNome, autorHandle: `@${primeiroNome}`, conteudo },
        posts,
      );
      setPosts([post, ...posts]);
      setNovoPost('');
    } finally {
      setPublicando(false);
    }
  }, [novoPost, publicando, usuario, posts]);

  const handleCurtir = useCallback(
    async (postId: string) => {
      const atualizados = await toggleCurtidaPost(postId, posts);
      setPosts(atualizados);
    },
    [posts],
  );

  const primeiroNome = usuario?.nomeCompleto?.trim().split(/\s+/)[0] || 'Visitante';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.menuButton}
            activeOpacity={0.7}
            onPress={abrir}
            accessibilityLabel="Abrir menu"
            accessibilityRole="button"
          >
            <Menu size={22} color={colors.navy} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Olá, {primeiroNome}</Text>
            <Text style={styles.subtitle}>Veja o que está acontecendo no Clareo</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.composerCard}>
            <FormField
              label="Compartilhar com a comunidade"
              value={novoPost}
              onChangeText={setNovoPost}
              placeholder="Compartilhe uma ideia ou atualização..."
              multiline
              maxLength={300}
            />
            <View style={styles.composerFooter}>
              <Badge label="Comunidade Aberta" variant="doador" />
              <TouchableOpacity
                style={[styles.publicarButton, !novoPost.trim() && styles.publicarDisabled]}
                activeOpacity={0.85}
                onPress={() => void handlePublicar()}
                disabled={!novoPost.trim() || publicando}
                accessibilityLabel="Publicar"
                accessibilityRole="button"
              >
                <Send size={14} color={colors.white} />
                <Text style={styles.publicarTexto}>
                  {publicando ? 'Publicando…' : 'Publicar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <EmptyState icon={MessageCircle} message="Nenhum post ainda. Seja o primeiro!" />
          </View>
        }
        renderItem={({ item: post }) => (
          <View style={styles.postCard}>
            <View style={styles.postHeader}>
              <View style={styles.postAvatar}>
                <Text style={styles.postSigla}>
                  {post.autorNome.trim().charAt(0).toUpperCase() || '?'}
                </Text>
              </View>
              <View style={styles.postInfo}>
                <View style={styles.postNomeRow}>
                  <Text style={styles.postNome} numberOfLines={1}>
                    {post.autorNome}
                  </Text>
                  <Badge label={post.categoria} variant="instituicao" />
                </View>
                <Text style={styles.postMeta}>
                  {post.autorHandle} • {post.tempo}
                </Text>
              </View>
            </View>
            <Text style={styles.postConteudo}>{post.conteudo}</Text>
            <View style={styles.postFooter}>
              <TouchableOpacity
                style={styles.acaoButton}
                activeOpacity={0.75}
                onPress={() => void handleCurtir(post.id)}
                accessibilityLabel={`Curtir, ${post.curtidas} curtidas`}
                accessibilityRole="button"
              >
                <Heart
                  size={16}
                  color={post.curtido ? colors.danger : colors.textSecondary}
                  fill={post.curtido ? colors.danger : 'transparent'}
                />
                <Text style={[styles.acaoTexto, post.curtido && styles.acaoTextoAtivo]}>
                  {post.curtidas}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acaoButton}
                activeOpacity={0.75}
                onPress={() => showComingSoon('Comentários do feed')}
                accessibilityLabel={`${post.comentarios} comentários`}
                accessibilityRole="button"
              >
                <MessageCircle size={16} color={colors.textSecondary} />
                <Text style={styles.acaoTexto}>{post.comentarios}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: exploreColors.homeBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  composerCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 10,
    ...cardShadow,
  },
  composerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  publicarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  publicarDisabled: {
    opacity: 0.6,
  },
  publicarTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    ...cardShadow,
  },
  postCard: {
    backgroundColor: colors.card,
    borderRadius: radius.cardSmall,
    padding: 14,
    gap: 10,
    ...cardShadow,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postSigla: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  postInfo: {
    flex: 1,
    gap: 2,
  },
  postNomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postNome: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  postMeta: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  postConteudo: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.navy,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  acaoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  acaoTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  acaoTextoAtivo: {
    color: colors.danger,
  },
});
