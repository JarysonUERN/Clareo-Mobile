import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadows } from '../theme';
import { Avatar } from './Avatar';
import { Badge } from './Badge';
import { useAuth } from '../hooks/useAuth';
import { useLayout } from '../contexts/LayoutContext';
import { useCampaigns } from '../contexts/CampaignContext';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SIDEBAR_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 310);

export type PrimaryTabKey =
  | 'Home'
  | 'Explore'
  | 'Notifications'
  | 'Profile'
  | 'DonationHistory';

export interface SidebarProps {
  onSelectTab: (tab: PrimaryTabKey) => void;
  onSelectInstitution?: (institutionName: string) => void;
}

interface MenuItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  tab?: PrimaryTabKey;
  badge?: string;
}

const MAIN_MENU_ITEMS: MenuItem[] = [
  { key: 'home', label: 'Início / Feed', icon: 'home-outline', tab: 'Home' },
  { key: 'explore', label: 'Explorar Campanhas', icon: 'compass-outline', tab: 'Explore' },
  {
    key: 'history',
    label: 'Histórico',
    icon: 'receipt-outline',
    tab: 'DonationHistory',
  },
  {
    key: 'notifications',
    label: 'Notificações',
    icon: 'notifications-outline',
    tab: 'Notifications',
    badge: '2',
  },
  { key: 'profile', label: 'Meu Perfil', icon: 'person-outline', tab: 'Profile' },
];

export function Sidebar({ onSelectTab, onSelectInstitution }: SidebarProps) {
  const { user, signOut } = useAuth();
  const { isSidebarOpen, closeSidebar, activeTab } = useLayout();
  const { institutions, transactions } = useCampaigns();
  const [visible, setVisible] = useState(false);

  const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isSidebarOpen) {
      setVisible(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -SIDEBAR_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setVisible(false);
        }
      });
    }
  }, [isSidebarOpen, slideAnim, backdropAnim]);

  if (!visible && !isSidebarOpen) {
    return null;
  }

  const handleMenuPress = (item: MenuItem) => {
    if (item.tab) {
      onSelectTab(item.tab);
    }
    closeSidebar();
  };

  const handleInstitutionPress = (name: string) => {
    onSelectInstitution?.(name);
    closeSidebar();
  };

  const handleSignOut = () => {
    closeSidebar();
    signOut();
  };

  const institutionList = Object.values(institutions);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={closeSidebar}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropAnim,
            },
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Drawer Panel */}
      <Animated.View
        style={[
          styles.drawer,
          {
            width: SIDEBAR_WIDTH,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          {/* User Profile Header */}
          <View style={styles.drawerHeader}>
            <View style={styles.headerTopRow}>
              <Avatar name={user?.name || 'Usuário Clareo'} size="lg" />
              <TouchableOpacity
                onPress={closeSidebar}
                style={styles.closeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.userName}>{user?.name || 'Usuário Clareo'}</Text>
            <Text style={styles.userHandle}>{user?.username || '@usuario'}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statBadge}>
                <Text style={styles.statNumber}>348</Text>
                <Text style={styles.statText}> Seguidores</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statNumber}>180</Text>
                <Text style={styles.statText}> Seguindo</Text>
              </View>
            </View>
          </View>

          {/* Menu Items */}
          <ScrollView
            style={styles.menuScroll}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionLabel}>NAVEGAÇÃO PRINCIPAL</Text>
            {MAIN_MENU_ITEMS.map((item) => {
              const isExploreSubRoute =
                item.tab === 'Explore' &&
                (activeTab === 'CampaignDetails' ||
                  activeTab === 'InstitutionProfile');
              const isActive = item.tab === activeTab || isExploreSubRoute;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.menuItem, isActive && styles.menuItemActive]}
                  activeOpacity={0.75}
                  onPress={() => handleMenuPress(item)}
                >
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={isActive ? colors.primary : colors.textSecondary}
                    style={styles.menuIcon}
                  />
                  <Text
                    style={[
                      styles.menuLabel,
                      isActive && styles.menuLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.tab === 'DonationHistory' ? (
                    <Badge
                      label={String(transactions.length)}
                      variant={isActive ? 'primary' : 'secondary'}
                    />
                  ) : item.badge ? (
                    <Badge
                      label={item.badge}
                      variant={isActive ? 'primary' : 'neutral'}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}

            <View style={styles.divider} />

            {/* Quick Access to Institutions */}
            <Text style={styles.sectionLabel}>INSTITUIÇÕES EM DESTAQUE</Text>
            {institutionList.slice(0, 4).map((inst) => (
              <TouchableOpacity
                key={inst.name}
                style={styles.institutionItem}
                activeOpacity={0.75}
                onPress={() => handleInstitutionPress(inst.name)}
              >
                <Avatar
                  name={inst.name}
                  imageUri={inst.avatarUri}
                  size="sm"
                />
                <View style={styles.institutionTextCol}>
                  <View style={styles.institutionNameRow}>
                    <Text style={styles.institutionLabel} numberOfLines={1}>
                      {inst.name}
                    </Text>
                    {inst.verified && (
                      <Ionicons
                        name="checkmark-circle"
                        size={13}
                        color={colors.primary}
                        style={styles.verifiedIcon}
                      />
                    )}
                  </View>
                  <Text style={styles.institutionLocation} numberOfLines={1}>
                    {inst.location}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Footer / Logout */}
          <View style={styles.drawerFooter}>
            <TouchableOpacity
              style={styles.logoutButton}
              activeOpacity={0.75}
              onPress={handleSignOut}
            >
              <Ionicons
                name="log-out-outline"
                size={20}
                color={colors.error}
                style={styles.menuIcon}
              />
              <Text style={styles.logoutText}>Sair da Conta</Text>
            </TouchableOpacity>
            <Text style={styles.versionText}>Clareo Mobile v0.1.0</Text>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    zIndex: 50,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    zIndex: 60,
    ...shadows.lg,
  },
  safeArea: {
    flex: 1,
  },
  drawerHeader: {
    padding: spacing.md,
    backgroundColor: colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    ...typography.h3,
    color: colors.text,
  },
  userHandle: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statNumber: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
  },
  statText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  menuScroll: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.md,
  },
  sectionLabel: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
    letterSpacing: 0.6,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  menuItemActive: {
    backgroundColor: colors.primarySoft,
  },
  menuIcon: {
    marginRight: spacing.sm,
  },
  menuLabel: {
    ...typography.body,
    fontSize: 15,
    color: colors.textSecondary,
    flex: 1,
  },
  menuLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  institutionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  institutionTextCol: {
    flex: 1,
    marginLeft: spacing.xs,
    marginRight: spacing.xs,
  },
  institutionNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  institutionLabel: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    flexShrink: 1,
  },
  verifiedIcon: {
    marginLeft: 3,
  },
  institutionLocation: {
    ...typography.caption,
    color: colors.textMuted,
  },
  drawerFooter: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  logoutText: {
    ...typography.body,
    color: colors.error,
    fontWeight: '600',
  },
  versionText: {
    ...typography.caption,
    paddingHorizontal: spacing.xs,
  },
});
