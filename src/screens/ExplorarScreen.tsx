import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, User } from 'lucide-react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import CardCampanhaExplorar from '../components/CardCampanhaExplorar';
import ChipFilterRow, { type ChipOption } from '../components/ChipFilterRow';
import FeedSectionHeader from '../components/FeedSectionHeader';
import EmptyState from '../components/EmptyState';
import { BottomNavBarStandalone } from '../components/BottomNavBar';
import { colors, exploreColors } from '../theme';
import type { Campanha, Usuario } from '../types/models';
import { getCampanhas, getUsuario } from '../services/storage';
import { sincronizarCampanhasDaApi } from '../services/campanhasApi';
import { getLocalPerfil, isCampanhaLocal, norm } from '../services/location';
import { MOCK_BUSCAS_RELACIONADAS, MOCK_PLACEHOLDER_BUSCA } from '../mocks/campanhas.mock';
import type { RootStackParamList } from '../navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default function ExplorarScreen() {
  const navigation = useNavigation<Navigation>();
  const insets = useSafeAreaInsets();
  const [campanhas, setCampanhas] = useState<Campanha[]>([]);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [termo, setTermo] = useState('');
  const [filtro, setFiltro] = useState('todos');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getCampanhas(), getUsuario()]).then(([c, u]) => {
        if (!active) return;
        setCampanhas(c);
        setUsuario(u);
      });
      void sincronizarCampanhasDaApi().then((sincronizou) => {
        if (!active || !sincronizou) return;
        getCampanhas().then((atualizadas) => {
          if (active) setCampanhas(atualizadas);
        });
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const local = useMemo(() => getLocalPerfil(usuario), [usuario]);
  const temLocal = !!local;

  const filtros: ChipOption[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'proximas', label: 'Mais próximas', disabled: !temLocal },
    { key: 'urgentes', label: 'Mais urgentes' },
    { key: 'apoio', label: 'Com mais apoio' },
  ];

  const filtradas = useMemo(() => {
    const q = norm(termo);
    let list = campanhas.filter((c) => c.status !== 'encerrada');
    if (q) {
      list = list.filter(
        (c) =>
          norm(c.titulo).includes(q) ||
          norm(c.descricaoCurta).includes(q) ||
          norm(c.cidade).includes(q),
      );
    }
    if (filtro === 'proximas' && local) {
      list = [...list].sort(
        (a, b) => Number(isCampanhaLocal(b, local)) - Number(isCampanhaLocal(a, local)),
      );
    }
    if (filtro === 'urgentes') {
      list = [...list].sort((a, b) => (a.diasRestantes ?? Infinity) - (b.diasRestantes ?? Infinity));
    }
    if (filtro === 'apoio') {
      list = [...list].sort((a, b) => (b.qtdApoiadores ?? 0) - (a.qtdApoiadores ?? 0));
    }
    return list;
  }, [campanhas, termo, filtro, local]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.logoCircle}>
          <Svg width={16} height={15} viewBox="0 0 67 64" fill="none">
            <G clipPath="url(#clip0_28_140)">
              <Path d="M11.5263 38.6989C20.8089 34.9883 25.429 39.058 34.6548 39.7385C37.0103 39.9123 39.7822 38.8005 42.0416 39.1139C43.1779 39.2715 42.4562 42.0691 42.166 42.7035C39.9443 50.1755 24.99 44.8086 24.1189 47.1245C24.2397 47.3625 24.3843 47.5515 24.5947 47.7267C25.9485 48.8538 29.2692 49.9581 31.0575 50.4883C47.1125 55.2488 52.6394 39.632 60.878 38.8243C62.3968 38.6754 63.5406 39.085 64.7033 39.9919C65.2291 40.6343 65.3402 40.5371 65.2818 41.1496C63.8666 42.6956 53.8926 52.577 52.5207 53.4079C48.5767 57.5211 41.009 61.1168 34.896 61.4048C24.6513 61.8876 16.6924 55.4435 6.96047 59.3252C3.54595 60.6873 2.16826 63.2843 0.684307 64L0.632873 63.5069C-1.61087 54.8157 2.13265 42.2775 11.5263 38.6989Z" fill="white" />
              <Path d="M64.7033 39.9918C65.2291 40.6342 65.3402 40.537 65.2818 41.1495C63.8666 42.6955 53.8926 52.577 52.5207 53.4079C48.5767 57.5211 41.009 61.1168 34.896 61.4048C24.6513 61.8875 16.6924 55.4434 6.96047 59.3251C3.54594 60.6872 2.16826 63.2843 0.684304 64L0.63287 63.5068C1.50647 59.8797 3.07277 56.2348 6.53704 54.1556C14.2461 49.5281 22.3537 54.9083 30.0098 56.2308C38.9343 57.7724 42.8142 55.4289 49.6753 51.0119C54.1319 47.4223 59.5287 41.0099 64.7033 39.9918Z" fill="white" />
              <Path d="M64.7033 39.9918C65.2291 40.6342 65.3402 40.537 65.2818 41.1495C63.8666 42.6955 53.8926 52.577 52.5207 53.4079C52.6451 52.2171 57.8177 48.9139 58.2908 47.4616C57.6952 46.5377 56.9152 47.5662 56.3573 45.8141C55.5301 46.1835 51.6011 50.078 50.0164 51.0974L49.6753 51.0119C54.1319 47.4223 59.5288 41.0099 64.7033 39.9918Z" fill="white" />
              <Path d="M11.5263 38.6989C20.8089 34.9883 25.429 39.058 34.6548 39.7385C37.0103 39.9123 39.7822 38.8005 42.0416 39.1139C43.1779 39.2715 42.4562 42.0691 42.166 42.7035C42.0794 42.4391 42.1113 39.9817 42.1019 39.5027L41.9549 39.4127C41.3519 40.8595 41.3425 41.2611 39.8369 41.9995C33.9858 44.8704 27.5714 41.8601 21.5805 41.1632C20.066 40.9871 16.2677 41.6376 15.5453 41.4378C16.7583 41.0708 17.3214 41.0611 18.5762 41.0215C18.6386 40.5048 15.561 39.8033 14.9894 38.2269L14.959 38.1406C13.6964 37.8428 12.634 39.0602 11.5263 38.6989Z" fill="white" />
              <Path d="M15.8738 35.1349C12.8112 33.2983 6.9925 26.8807 5.21948 23.8008C2.90168 19.8413 2.36162 15.1566 3.72196 10.8118C5.44995 5.26619 9.98175 1.46967 15.8721 0.283623C17.1903 0.0182811 20.0574 -0.162264 21.3591 0.216616C24.8003 0.443693 29.6423 3.01393 31.278 5.96359C30.3622 5.56855 29.4388 4.66743 28.1537 4.09004C27.3396 3.11778 23.8186 2.70548 22.5303 2.78506C23.3288 3.20041 22.9899 2.6584 23.5023 3.09351C23.0238 3.53958 22.5365 4.04405 22.0121 4.43766C19.7507 6.13552 22.0658 6.58393 18.7606 7.03C13.6951 8.25197 10.6706 11.0214 10.5107 16.2209C12.4371 24.2681 21.9864 31.5397 28.3986 36.6511C23.6968 34.9754 20.7404 34.8063 15.8738 35.1349Z" fill="white" />
              <Path d="M20.8411 2.73438L22.5303 2.78504C23.3288 3.20039 22.9898 2.65838 23.5023 3.09349C23.0238 3.53956 22.5365 4.04403 22.012 4.43763C19.7507 6.1355 22.0658 6.5839 18.7605 7.02997C13.6951 8.25194 10.6706 11.0214 10.5107 16.2209C10.4407 16.1016 10.3695 15.9914 10.3413 15.8541C9.2157 10.4018 13.0964 4.9746 18.4954 3.27063C19.2086 3.04553 20.0742 2.88564 20.8411 2.73438Z" fill="white" />
              <Path d="M21.3591 0.216675C24.8004 0.443751 29.6423 3.01399 31.278 5.96365C30.3622 5.5686 29.4388 4.66748 28.1537 4.09009C27.3396 3.11783 23.8186 2.70554 22.5303 2.78512L20.8411 2.73446C23.7182 1.92855 23.8738 2.47253 26.4719 2.87225L26.6209 2.55229L26.6237 2.54941C25.2385 0.90886 23.378 1.20402 21.3683 0.41878L21.3591 0.216675Z" fill="white" />
              <Path d="M32.6799 7.71755C35.8306 3.6052 39.2603 1.0946 44.6911 0.284739C48.7708 -0.306846 52.9278 0.685536 56.233 3.03984C58.3774 4.55212 59.8416 6.44887 60.8102 8.7985C58.7637 9.67821 56.3178 10.8034 54.2675 11.5949C53.3272 10.3228 52.5735 9.37175 51.2318 8.53998C46.3173 5.49474 41.3406 7.67856 38.0543 11.6763C36.7427 13.2719 34.9545 16.248 32.5782 15.8479C30.2661 15.4252 28.7642 12.7273 27.3679 11.1259C26.9722 10.6719 25.8989 9.78802 25.639 9.39725C23.0228 7.7276 21.8752 7.2404 18.7606 7.03003C22.0658 6.58396 19.7507 6.13556 22.0121 4.43769C22.5365 4.04408 23.0238 3.53962 23.5023 3.09355C22.9899 2.65844 23.3288 3.20044 22.5303 2.78509C23.8186 2.70551 27.3396 3.11781 28.1537 4.09007C29.4388 4.66746 30.3622 5.56858 31.278 5.96363L32.6799 7.71755Z" fill="white" />
              <Path d="M22.5303 2.78501C23.8186 2.70542 27.3396 3.11772 28.1537 4.08999C27.1832 4.21089 24.8886 2.78789 24.347 3.41325C23.6677 4.19813 22.0234 5.95941 21.8575 6.92449C22.9893 7.96107 24.3562 7.33822 25.639 9.39716C23.0228 7.72752 21.8752 7.24032 18.7606 7.02994C22.0658 6.58388 19.7507 6.13548 22.0121 4.43761C22.5365 4.04399 23.0238 3.53954 23.5023 3.09347C22.9899 2.65836 23.3288 3.20036 22.5303 2.78501Z" fill="white" />
              <Path d="M61.8805 10.6982C62.7699 10.2775 65.2027 9.03686 66.1053 9.03956L66.1618 9.4486C66.1731 13.7487 65.93 20.4605 65.6662 24.8063L61.3981 21.9896C57.5313 28.2392 51.179 35.0776 44.9228 39.3298C43.1138 35.3915 39.6334 37.177 35.874 37.5484C42.2677 32.7077 51.7444 24.9002 55.5169 17.9277C54.1527 16.8956 52.9014 16.285 51.5597 15.3803C54.1451 13.9605 59.0294 11.9382 61.8805 10.6982Z" fill="white" />
              <Path d="M61.8805 10.6982C62.7699 10.2775 65.2027 9.03686 66.1053 9.03956L66.1618 9.4486C64.5884 10.3607 61.3396 16.9326 60.2655 17.6631C60.9101 15.983 61.9653 12.9203 62.3045 11.128C62.1462 10.8483 62.1726 10.8411 61.8805 10.6982Z" fill="white" />
              <Path d="M46.7583 40.9138C48.2733 39.4448 50.4554 37.9031 52.1608 36.5963C53.6024 35.4911 57.6444 34.1337 58.3548 36.7616C58.123 37.4859 52.8844 40.6003 52.0063 41.6781C51.7915 41.941 49.6036 43.6481 49.2457 43.8788C48.1452 45.2446 44.4348 47.5077 42.7162 48.1725C41.9436 47.9144 41.8324 47.6947 41.546 47.0129C44.5046 44.8123 43.34 43.0797 46.7583 40.9138Z" fill="white" />
              <Path d="M41.546 47.0129C44.5046 44.8123 43.34 43.0797 46.7583 40.9138C46.3362 41.9511 45.5127 42.0877 45.0454 42.8111C44.4593 43.7205 44.122 44.7764 43.4719 45.7134C43.8036 46.1872 43.8845 46.22 44.4235 46.4745C46.3117 46.6933 47.9247 43.8406 49.2457 43.8788C48.1452 45.2446 44.4348 47.5076 42.7162 48.1725C41.9436 47.9144 41.8324 47.6946 41.546 47.0129Z" fill="white" />
              <Path d="M36.3545 49.3194C38.5762 48.6529 39.5731 48.1999 41.546 47.0129C41.8324 47.6946 41.9436 47.9144 42.7162 48.1725C40.666 49.034 38.5612 49.2429 36.3545 49.3194Z" fill="white" />
            </G>
            <Defs>
              <ClipPath id="clip0_28_140">
                <Rect width={67} height={64} fill="white" />
              </ClipPath>
            </Defs>
          </Svg>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          accessibilityLabel="Ir para o perfil"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Perfil' })}
        >
          {usuario?.fotoUri ? (
            <Image source={{ uri: usuario.fotoUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <User size={14} color={colors.navy} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Explorar Campanhas</Text>

        <View style={styles.searchBar}>
          <Search size={14} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={termo}
            onChangeText={setTermo}
            placeholder={MOCK_PLACEHOLDER_BUSCA}
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>

        <Text style={styles.relatedLabel}>Buscas relacionadas</Text>
        <View style={styles.relatedChips}>
          {MOCK_BUSCAS_RELACIONADAS.map((busca) => (
            <TouchableOpacity
              key={busca}
              style={styles.relatedChip}
              activeOpacity={0.75}
              onPress={() => setTermo(busca)}
            >
              <Text style={styles.relatedChipText}>{busca}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ChipFilterRow options={filtros} value={filtro} onChange={setFiltro} />

        <FeedSectionHeader title="Campanhas próximas" />

        {filtradas.length === 0 ? (
          <EmptyState message="Nenhuma campanha encontrada" />
        ) : (
          filtradas.map((c) => (
            <CardCampanhaExplorar
              key={c.id}
              campanha={c}
              onPress={() => navigation.navigate('CampanhaDetalhe', { campanhaId: c.id })}
              onApoiar={() => navigation.navigate('CampanhaDetalhe', { campanhaId: c.id })}
            />
          ))
        )}
      </ScrollView>

      <BottomNavBarStandalone active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: exploreColors.exploreBg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  logoCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  avatarFallback: {
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.navy,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
    height: 34,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: colors.navy,
    padding: 0,
  },
  relatedLabel: {
    fontSize: 9,
    color: colors.textSecondary,
  },
  relatedChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  relatedChip: {
    backgroundColor: exploreColors.chipBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  relatedChipText: {
    fontSize: 9,
    color: exploreColors.chipText,
  },
});
