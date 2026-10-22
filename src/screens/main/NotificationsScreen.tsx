import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, Header, Card, Badge } from '../../components';
import { colors, spacing, typography, radius } from '../../theme';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  unread?: boolean;
}

const NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: 'Bem-vindo ao Clareo Mobile!',
    description: 'Explore as abas inferiores e teste os componentes do seu novo Design System.',
    time: 'Agora',
    icon: 'bulb-outline',
    unread: true,
  },
  {
    id: '2',
    title: 'Camila Rocha curtiu sua publicação',
    description: '"Acabamos de estruturar a base do Clareo Mobile..."',
    time: 'Há 20 min',
    icon: 'heart-outline',
    unread: true,
  },
  {
    id: '3',
    title: 'Nova comunidade em destaque',
    description: 'A comunidade "Tecnologia & Inovação" atingiu 1.400 membros.',
    time: 'Há 2 horas',
    icon: 'people-outline',
    unread: false,
  },
];

export function NotificationsScreen() {
  return (
    <ScreenContainer edges={['left', 'right']}>
      <Header
        title="Suas Atividades"
        subtitle="Acompanhe suas interações e novidades"
      />

      {NOTIFICATIONS.map((item) => (
        <Card
          key={item.id}
          variant={item.unread ? 'elevated' : 'outlined'}
          padding="md"
          style={styles.card}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconContainer,
                item.unread && { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={item.unread ? colors.primary : colors.textSecondary}
              />
            </View>
            <View style={styles.content}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{item.title}</Text>
                {item.unread && <Badge label="Nova" variant="primary" />}
              </View>
              <Text style={styles.description}>{item.description}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </View>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.xs,
  },
  description: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  time: {
    ...typography.caption,
  },
});
