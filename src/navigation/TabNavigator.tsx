import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from '../types/navigation';
import { HomeScreen } from '../screens/main/HomeScreen';
import { ExploreScreen } from '../screens/main/ExploreScreen';
import { NotificationsScreen } from '../screens/main/NotificationsScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { DonationHistoryScreen } from '../screens/main/DonationHistoryScreen';
import { CampaignDetailsScreen } from '../screens/main/CampaignDetailsScreen';
import { InstitutionProfileScreen } from '../screens/main/InstitutionProfileScreen';
import { Navbar, Sidebar, PrimaryTabKey } from '../components';
import { useLayout } from '../contexts/LayoutContext';
import { navigationRef } from './RootNavigator';
import { colors, typography } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function TabNavigator() {
  const { setActiveTab } = useLayout();

  const handleNavigateTab = (tab: PrimaryTabKey) => {
    setActiveTab(tab);
    if (navigationRef.isReady()) {
      navigationRef.navigate(tab);
    }
  };

  const handleNavigateInstitution = (institutionSlug: string) => {
    setActiveTab('InstitutionProfile');
    if (navigationRef.isReady()) {
      navigationRef.navigate('InstitutionProfile', { institutionSlug });
    }
  };

  const handleBackPress = () => {
    if (navigationRef.isReady()) {
      if (navigationRef.canGoBack()) {
        navigationRef.goBack();
      } else {
        navigationRef.navigate('Explore');
      }
    }
  };

  return (
    <View style={styles.layoutWrapper}>
      {/* Global Top Navbar (Present on all pages) */}
      <Navbar
        onNavigateTab={handleNavigateTab}
        onBackPress={handleBackPress}
      />

      {/* Main Content + Persistent Bottom Tabs */}
      <View style={styles.contentWrapper}>
        <Tab.Navigator
          backBehavior="history"
          screenListeners={{
            state: (e) => {
              const state = e.data.state;
              if (state && state.routes[state.index]) {
                const currentRoute = state.routes[state.index]
                  .name as keyof MainTabParamList;
                setActiveTab(currentRoute);
              }
            },
          }}
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            tabBarLabelStyle: {
              ...typography.caption,
              fontSize: 11,
              marginBottom: Platform.OS === 'ios' ? 0 : 6,
            },
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              height: Platform.OS === 'ios' ? 84 : 64,
              paddingTop: 6,
            },
            tabBarIcon: ({ focused, color, size }) => {
              let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

              if (route.name === 'Home') {
                iconName = focused ? 'home' : 'home-outline';
              } else if (route.name === 'Explore') {
                iconName = focused ? 'compass' : 'compass-outline';
              } else if (route.name === 'Notifications') {
                iconName = focused ? 'notifications' : 'notifications-outline';
              } else if (route.name === 'Profile') {
                iconName = focused ? 'person' : 'person-outline';
              }

              return <Ionicons name={iconName} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{ tabBarLabel: 'Início' }}
          />
          <Tab.Screen
            name="Explore"
            component={ExploreScreen}
            options={{ tabBarLabel: 'Explorar' }}
          />
          <Tab.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ tabBarLabel: 'Alertas', tabBarBadge: 2 }}
          />
          <Tab.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ tabBarLabel: 'Perfil' }}
          />

          {/* Detail & Sidebar Screens inside the global layout shell (Navbar + Sidebar + Bottom Bar remain active) */}
          <Tab.Screen
            name="DonationHistory"
            component={DonationHistoryScreen}
            options={{
              tabBarButton: () => null,
            }}
          />
          <Tab.Screen
            name="CampaignDetails"
            component={CampaignDetailsScreen}
            options={{
              tabBarButton: () => null,
            }}
          />
          <Tab.Screen
            name="InstitutionProfile"
            component={InstitutionProfileScreen}
            options={{
              tabBarButton: () => null,
            }}
          />
        </Tab.Navigator>
      </View>

      {/* Global Slide-out Sidebar Drawer (Accessible from every page) */}
      <Sidebar
        onSelectTab={handleNavigateTab}
        onSelectInstitution={handleNavigateInstitution}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layoutWrapper: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentWrapper: {
    flex: 1,
  },
});
