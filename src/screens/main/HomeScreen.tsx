import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, Card, Avatar, Badge, Button, Input } from '../../components';
import { colors, spacing, typography } from '../../theme';
import { useAuth } from '../../hooks/useAuth';

interface PostItem {
  id: string;
  author: string;
  handle: string;
  category: string;
  timeAgo: string;
  content: string;
  likes: number;
  comments: number;
  liked?: boolean;
}

const INITIAL_POSTS: PostItem[] = [
  {
    id: '1',
    author: 'Camila Rocha',
    handle: '@camilarocha',
    category: 'Design System',
    timeAgo: 'há 15 min',
    content:
      'Acabamos de estruturar a base do Clareo Mobile com React Navigation e um Design System modular em TypeScript! O que acharam da paleta de cores?',
    likes: 24,
    comments: 6,
    liked: true,
  },
  {
    id: '2',
    author: 'Lucas Mendes',
    handle: '@lucasmendes',
    category: 'Comunidade',
    timeAgo: 'há 1h',
    content:
      'Dica rápida para quem está começando no app: personalizem o perfil na aba inferior e explorem os grupos temáticos na aba Explorar.',
    likes: 18,
    comments: 3,
    liked: false,
  },
  {
    id: '3',
    author: 'Equipe Clareo',
    handle: '@clareo',
    category: 'Novidade',
    timeAgo: 'há 3h',
    content:
      'Bem-vindos ao Clareo! Esta arquitetura base foi pensada para escalar facilmente para qualquer funcionalidade futura.',
    likes: 52,
    comments: 14,
    liked: false,
  },
];

export function HomeScreen() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [newPostText, setNewPostText] = useState('');

  const handlePublish = () => {
    if (!newPostText.trim()) return;
    const newPost: PostItem = {
      id: String(Date.now()),
      author: user?.name || 'Usuário Clareo',
      handle: user?.username || '@usuario',
      category: 'Geral',
      timeAgo: 'agora',
      content: newPostText.trim(),
      likes: 0,
      comments: 0,
      liked: false,
    };
    setPosts([newPost, ...posts]);
    setNewPostText('');
  };

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  return (
    <ScreenContainer edges={['left', 'right']}>
      {/* Top Greeting Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Olá, {user?.name?.split(' ')[0] || 'Visitante'} 👋</Text>
          <Text style={styles.subGreeting}>Veja o que está acontecendo no Clareo</Text>
        </View>
      </View>

      {/* Quick Post Composer */}
      <Card variant="elevated" padding="md" style={styles.composerCard}>
        <Input
          placeholder="Compartilhe uma ideia ou atualização..."
          value={newPostText}
          onChangeText={setNewPostText}
          leftIcon="chatbubble-ellipses-outline"
          containerStyle={styles.composerInput}
        />
        <View style={styles.composerFooter}>
          <Badge label="Comunidade Aberta" variant="secondary" />
          <Button
            title="Publicar"
            size="sm"
            fullWidth={false}
            onPress={handlePublish}
            disabled={!newPostText.trim()}
            rightIcon="send"
          />
        </View>
      </Card>

      {/* Feed Section */}
      <Text style={styles.sectionTitle}>Feed da Comunidade</Text>

      {posts.map((post) => (
        <Card key={post.id} variant="elevated" padding="md" style={styles.postCard}>
          <View style={styles.postHeader}>
            <Avatar name={post.author} size="sm" />
            <View style={styles.postAuthorInfo}>
              <Text style={styles.postAuthor}>{post.author}</Text>
              <Text style={styles.postMeta}>
                {post.handle} • {post.timeAgo}
              </Text>
            </View>
            <Badge label={post.category} variant="primary" />
          </View>

          <Text style={styles.postContent}>{post.content}</Text>

          <View style={styles.postActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => toggleLike(post.id)}
            >
              <Ionicons
                name={post.liked ? 'heart' : 'heart-outline'}
                size={20}
                color={post.liked ? colors.error : colors.textSecondary}
              />
              <Text
                style={[
                  styles.actionText,
                  post.liked && { color: colors.error, fontWeight: '600' },
                ]}
              >
                {post.likes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons
                name="chatbubble-outline"
                size={19}
                color={colors.textSecondary}
              />
              <Text style={styles.actionText}>{post.comments}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Ionicons
                name="share-social-outline"
                size={19}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  greeting: {
    ...typography.h1,
  },
  subGreeting: {
    ...typography.bodySmall,
    marginTop: 2,
  },
  composerCard: {
    marginBottom: spacing.lg,
  },
  composerInput: {
    marginBottom: spacing.sm,
  },
  composerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  postCard: {
    marginBottom: spacing.md,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  postAuthorInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  postAuthor: {
    ...typography.body,
    fontWeight: '600',
  },
  postMeta: {
    ...typography.caption,
  },
  postContent: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.sm,
    gap: spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  actionText: {
    ...typography.bodySmall,
    marginLeft: spacing.xxs,
  },
});

