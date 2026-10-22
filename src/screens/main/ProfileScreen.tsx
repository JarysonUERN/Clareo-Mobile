import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  ScreenContainer,
  Header,
  Card,
  Avatar,
  Button,
  Badge,
} from '../../components';
import { colors, spacing, typography } from '../../theme';
import { useAuth } from '../../hooks/useAuth';

export function ProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <ScreenContainer edges={['left', 'right']}>
      <Header
        title="Visão Geral da Conta"
        subtitle="Gerencie sua conta e veja os componentes base"
        rightIcon="settings-outline"
      />

      {/* User Info Card */}
      <Card variant="elevated" padding="lg" style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <Avatar name={user?.name || 'Usuário Clareo'} size="xl" />
          <Text style={styles.name}>{user?.name || 'Usuário Clareo'}</Text>
          <Text style={styles.username}>{user?.username || '@usuario'}</Text>
          <Text style={styles.bio}>
            {user?.bio || 'Construindo conexões e comunidades no Clareo Mobile.'}
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Publicações</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>348</Text>
            <Text style={styles.statLabel}>Seguidores</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>180</Text>
            <Text style={styles.statLabel}>Seguindo</Text>
          </View>
        </View>
      </Card>

      {/* Design System Quick Preview */}
      <Card variant="outlined" padding="md" style={styles.dsCard}>
        <Text style={styles.sectionTitle}>Design System Clareo</Text>
        <Text style={styles.sectionSubtitle}>
          Componentes reutilizáveis prontos em src/components e src/theme:
        </Text>

        <View style={styles.badgeRow}>
          <Badge label="Primary" variant="primary" />
          <Badge label="Secondary" variant="secondary" />
          <Badge label="Success" variant="success" />
          <Badge label="Warning" variant="warning" />
          <Badge label="Error" variant="error" />
        </View>

        <View style={styles.buttonStack}>
          <Button title="Botão Primary" variant="primary" size="sm" />
          <Button title="Botão Secondary" variant="secondary" size="sm" style={styles.mtXs} />
          <Button title="Botão Outline" variant="outline" size="sm" style={styles.mtXs} />
        </View>
      </Card>

      <Button
        title="Sair da Conta"
        variant="danger"
        leftIcon="log-out-outline"
        onPress={signOut}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    marginBottom: spacing.md,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  name: {
    ...typography.h1,
    marginTop: spacing.sm,
  },
  username: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  bio: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    ...typography.h2,
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.divider,
  },
  dsCard: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: 4,
  },
  sectionSubtitle: {
    ...typography.bodySmall,
    marginBottom: spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  buttonStack: {
    marginTop: spacing.xs,
  },
  mtXs: {
    marginTop: spacing.xs,
  },
});

