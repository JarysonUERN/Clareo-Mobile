import React from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import ScreenHeader from './ScreenHeader';
import { BottomNavBarStandalone, type BottomNavTab } from './BottomNavBar';
import { colors, spacing } from '../theme';

type ScreenScaffoldProps = {
  children?: React.ReactNode;
  bottomNavActive?: BottomNavTab;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export default function ScreenScaffold({
  children,
  bottomNavActive,
  contentContainerStyle,
}: ScreenScaffoldProps) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, contentContainerStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {bottomNavActive ? <BottomNavBarStandalone active={bottomNavActive} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: 8,
    paddingBottom: 32,
    gap: spacing.cardGap,
  },
});
