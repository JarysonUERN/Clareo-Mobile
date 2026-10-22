import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  ImageSourcePropType,
  ViewStyle,
  ImageStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

/**
 * ============================================================================
 * COMO ADICIONAR A LOGO DO CLAREO:
 * ============================================================================
 * Opção 1 (Arquivo Local - Recomendado):
 *   Coloque o arquivo da sua logo em `src/assets/logo.png` e altere a linha
 *   abaixo para:
 *   export const CLAREO_LOGO_SOURCE: ImageSourcePropType | null = require('../assets/logo.png');
 *
 * Opção 2 (URL de Imagem):
 *   export const CLAREO_LOGO_SOURCE: ImageSourcePropType | null = { uri: 'https://sua-url/logo.png' };
 * ============================================================================
 */
export const CLAREO_LOGO_SOURCE: ImageSourcePropType | null = require('../assets/logo.png')

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  source?: ImageSourcePropType | null;
  style?: ViewStyle;
  imageStyle?: ImageStyle;
}

const DIMENSIONS = {
  sm: { box: 30, icon: 18, borderRadius: radius.sm },
  md: { box: 44, icon: 26, borderRadius: radius.md },
  lg: { box: 68, icon: 40, borderRadius: radius.xl },
};

export function BrandLogo({
  size = 'md',
  source = CLAREO_LOGO_SOURCE,
  style,
  imageStyle,
}: BrandLogoProps) {
  const dim = DIMENSIONS[size];

  if (source) {
    return (
      <View
        style={[
          styles.imageWrapper,
          {
            width: dim.box,
            height: dim.box,
            borderRadius: dim.borderRadius,
          },
          style,
        ]}
      >
        <Image
          source={source}
          style={[
            styles.image,
            {
              width: dim.icon,
              height: dim.icon,
            },
            imageStyle,
          ]}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.fallbackBadge,
        {
          width: dim.box,
          height: dim.box,
          borderRadius: dim.borderRadius,
        },
        style,
      ]}
    >
      <Ionicons name="planet" size={dim.icon} color={colors.textInverse} />
    </View>
  );
}

const styles = StyleSheet.create({
  imageWrapper: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBadge: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

