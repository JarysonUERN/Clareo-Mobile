import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadows } from '../theme';
import { Avatar } from './Avatar';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useLayout } from '../contexts/LayoutContext';
import { MainTabParamList } from '../types/navigation';

export interface NavbarProps {
  title?: string;
  onNavigateTab?: (
    tab: 'Home' | 'Explore' | 'Notifications' | 'Profile' | 'DonationHistory'
  ) => void;
  onBackPress?: () => void;
}

const TAB_TITLES: Record<keyof MainTabParamList, string> = {
  Home: 'Clareo',
  Explore: 'Explorar Campanhas',
  Notifications: 'Notificações',
  Profile: 'Meu Perfil',
  DonationHistory: 'Histórico de Doações',
  CampaignDetails: 'Detalhes da Campanha',
  InstitutionProfile: 'Página da Instituição',
};

export function Navbar({ title, onNavigateTab, onBackPress }: NavbarProps) {
  const { user } = useAuth();
  const { openSidebar, activeTab } = useLayout();

  const displayTitle = title || TAB_TITLES[activeTab] || 'Clareo';
  const isHome = activeTab === 'Home';
  const isSubScreen =
    activeTab === 'CampaignDetails' ||
    activeTab === 'InstitutionProfile' ||
    activeTab === 'DonationHistory';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.container}>
        {/* Left: Hamburger Button + Optional Back Button + Brand/Title */}
        <View style={styles.leftSection}>
          <TouchableOpacity
            onPress={openSidebar}
            style={styles.menuButton}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="menu-outline" size={24} color={colors.text} />
          </TouchableOpacity>

          {isSubScreen && onBackPress && (
            <TouchableOpacity
              onPress={onBackPress}
              style={styles.backButton}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="arrow-back" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}

          <View style={styles.brandWrapper}>
            {isHome && <BrandLogo size="sm" style={styles.brandIcon} />}
            <Text
              style={[styles.title, isHome && styles.brandTitle]}
              numberOfLines={1}
            >
              {displayTitle}
            </Text>
          </View>
        </View>

        {/* Right: Quick Actions + Avatar */}
        <View style={styles.rightSection}>
          <TouchableOpacity
            style={styles.actionIconBtn}
            activeOpacity={0.7}
            onPress={() => onNavigateTab?.('Explore')}
          >
            <Ionicons name="compass-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionIconBtn}
            activeOpacity={0.7}
            onPress={() => onNavigateTab?.('Notifications')}
          >
            <Ionicons
              name="notifications-outline"
              size={20}
              color={colors.textSecondary}
            />
            <View style={styles.notificationDot} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onNavigateTab?.('Profile')}
            style={styles.avatarBtn}
          >
            <Avatar name={user?.name || 'Clareo'} size="sm" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
    zIndex: 10,
  },
  container: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.xs,
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  brandWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandIcon: {
    marginRight: spacing.xs,
  },
  title: {
    ...typography.h3,
    fontSize: 17,
    flexShrink: 1,
  },
  brandTitle: {
    ...typography.h2,
    fontSize: 19,
    color: colors.primary,
    fontWeight: '700',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.error,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  avatarBtn: {
    marginLeft: 2,
  },
});
