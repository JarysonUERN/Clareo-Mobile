import React from 'react';
import { Dimensions, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { House, Newspaper, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../theme';
import type { RootStackParamList } from '../navigation/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ARC_HEIGHT = 26;

export type BottomNavTab = 'home' | 'feed' | 'perfil';

type BottomNavBarProps = {
  active: BottomNavTab;
  onNavigate: (tab: BottomNavTab) => void;
};

export default function BottomNavBar({ active, onNavigate }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.wrapper}>
      <Svg
        width={SCREEN_WIDTH}
        height={ARC_HEIGHT}
        viewBox={`0 0 ${SCREEN_WIDTH} ${ARC_HEIGHT}`}
        style={styles.arc}
      >
        <Path
          d={`M0,${ARC_HEIGHT} Q${SCREEN_WIDTH / 2},${-10} ${SCREEN_WIDTH},${ARC_HEIGHT} Z`}
          fill={colors.navy}
        />
      </Svg>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <NavItem
          active={active === 'home'}
          onPress={() => onNavigate('home')}
          accessibilityLabel="Home"
          icon={<House size={24} color={colors.white} fill={active === 'home' ? colors.white : 'transparent'} />}
        />
        <NavItem
          active={active === 'feed'}
          onPress={() => onNavigate('feed')}
          accessibilityLabel="Feed"
          icon={<Newspaper size={24} color={colors.white} fill={active === 'feed' ? colors.white : 'transparent'} />}
        />
        <NavItem
          active={active === 'perfil'}
          onPress={() => onNavigate('perfil')}
          accessibilityLabel="Perfil"
          icon={<User size={24} color={colors.white} fill={active === 'perfil' ? colors.white : 'transparent'} />}
        />
      </View>
    </View>
  );
}

type NavItemProps = {
  icon: React.ReactNode;
  active: boolean;
  onPress: () => void;
  accessibilityLabel: string;
};

function NavItem({ icon, active, onPress, accessibilityLabel }: NavItemProps) {
  return (
    <TouchableOpacity
      style={styles.item}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      {icon}
      <View style={[styles.indicator, !active && styles.indicatorHidden]} />
    </TouchableOpacity>
  );
}

export function BottomNavBarStandalone({ active }: { active: BottomNavTab }) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <BottomNavBar
      active={active}
      onNavigate={(tab) =>
        navigation.navigate('MainTabs', {
          screen: tab === 'home' ? 'Home' : tab === 'feed' ? 'Feed' : 'Perfil',
        })
      }
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: 'transparent',
  },
  arc: {
    marginBottom: -1,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.navy,
    paddingTop: 10,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicator: {
    width: 24,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.white,
    marginTop: 5,
  },
  indicatorHidden: {
    backgroundColor: 'transparent',
  },
});
