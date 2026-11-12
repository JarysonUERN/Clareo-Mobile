import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Bell,
  Check,
  Compass,
  House,
  Newspaper,
  ReceiptText,
  User,
  X,
} from 'lucide-react-native';
import Avatar from './Avatar';
import Badge from './Badge';
import { colors, radius, cardShadow } from '../theme';
import type { Campanha, Instituicao, Usuario } from '../types/models';
import { getCampanhas, getDoacoes, getDepositos, getInstituicao, getUsuario } from '../services/storage';
import { countNaoLidas } from '../services/notificacoes';
import { useDrawer } from '../services/drawer';
import { useSession } from '../services/session';
import type { RootStackParamList } from '../navigation/types';

/**
 * Menu lateral global (drawer). Adaptado da Sidebar da v1
 * (autoria: GabrielHR0) para a navegação por stack + services locais.
 */

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 310);

type MenuItem = {
  key: string;
  label: string;
  Icon: typeof House;
  badge?: number;
  onPress: (navigation: NativeStackNavigationProp<RootStackParamList>) => void;
};

export default function AppDrawer() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { aberto, fechar } = useDrawer();
  const { session } = useSession();

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [instituicao, setInstituicao] = useState<Instituicao | null>(null);
  const [naoLidas, setNaoLidas] = useState(0);
  const [totalTransacoes, setTotalTransacoes] = useState(0);
  const [destaques, setDestaques] = useState<
    { nome: string; slug?: string; verificada: boolean; logoUri?: string | null }[]
  >([]);

  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (aberto) {
      setVisivel(true);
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
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setVisivel(false);
      });
    }
  }, [aberto, slideAnim, backdropAnim]);

  useEffect(() => {
    if (!aberto) return;
    let active = true;
    Promise.all([
      getUsuario(),
      getInstituicao(),
      countNaoLidas(),
      getDoacoes(),
      getDepositos(),
      getCampanhas(),
    ]).then(([u, i, n, doacoes, depositos, campanhas]) => {
      if (!active) return;
      setUsuario(u);
      setInstituicao(i);
      setNaoLidas(n);
      setTotalTransacoes(doacoes.length + depositos.length);

      // instituições em destaque: criadores únicos das campanhas (máx. 4)
      const vistos = new Set<string>();
      const lista: {
        nome: string;
        slug?: string;
        verificada: boolean;
        logoUri?: string | null;
      }[] = [];
      for (const campanha of campanhas as Campanha[]) {
        const criador = campanha.criador;
        if (criador?.tipo !== 'instituicao' || vistos.has(criador.nome)) continue;
        vistos.add(criador.nome);
        lista.push({
          nome: criador.nome,
          slug: criador.slug,
          verificada: criador.verificada ?? false,
          logoUri: criador.logoUri,
        });
        if (lista.length >= 4) break;
      }
      setDestaques(lista);
    });
    return () => {
      active = false;
    };
  }, [aberto]);

  const ir = useCallback(
    (fn: (navigation: NativeStackNavigationProp<RootStackParamList>) => void) => {
      fechar();
      fn(navigation);
    },
    [fechar, navigation],
  );

  if (!session || !visivel) return null;

  const ehInstitucional = session.tipoUsuario === 'institucional';
  const nomeExibido = ehInstitucional
    ? instituicao?.nome || 'Instituição'
    : usuario?.nomeCompleto || 'Usuário';
  const emailExibido = ehInstitucional
    ? instituicao?.emailContato || session.email
    : usuario?.email || session.email;

  const menu: MenuItem[] = [
    {
      key: 'home',
      label: 'Início',
      Icon: House,
      onPress: (nav) => nav.navigate('MainTabs', { screen: 'Home' }),
    },
    {
      key: 'explorar',
      label: 'Explorar campanhas',
      Icon: Compass,
      onPress: (nav) => nav.navigate('Explorar'),
    },
    {
      key: 'feed',
      label: 'Feed da comunidade',
      Icon: Newspaper,
      onPress: (nav) => nav.navigate('MainTabs', { screen: 'Feed' }),
    },
    {
      key: 'historico',
      label: 'Histórico',
      Icon: ReceiptText,
      badge: totalTransacoes,
      onPress: (nav) => nav.navigate('HistoricoTransacoes'),
    },
    {
      key: 'notificacoes',
      label: 'Notificações',
      Icon: Bell,
      badge: naoLidas,
      onPress: (nav) => nav.navigate('Notificacoes'),
    },
    {
      key: 'perfil',
      label: 'Meu perfil',
      Icon: User,
      onPress: (nav) => nav.navigate('MainTabs', { screen: 'Perfil' }),
    },
  ];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback onPress={fechar} accessibilityLabel="Fechar menu">
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.drawer,
          { width: DRAWER_WIDTH, transform: [{ translateX: slideAnim }] },
        ]}
      >
        <View style={[styles.conteudo, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.header}>
            <Avatar
              uri={ehInstitucional ? instituicao?.logoUri : usuario?.fotoUri}
              fallbackIcon={ehInstitucional ? 'building' : 'user'}
              size={56}
              backgroundColor={colors.card}
            />
            <TouchableOpacity
              style={styles.fecharButton}
              onPress={fechar}
              accessibilityLabel="Fechar menu"
              accessibilityRole="button"
              hitSlop={8}
            >
              <X size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={styles.nome} numberOfLines={1}>
              {nomeExibido}
            </Text>
            <Text style={styles.email} numberOfLines={1}>
              {emailExibido}
            </Text>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.secaoTitulo}>NAVEGAÇÃO PRINCIPAL</Text>
            {menu.map(({ key, label, Icon, badge, onPress }) => (
              <TouchableOpacity
                key={key}
                style={styles.menuItem}
                activeOpacity={0.75}
                onPress={() => ir(onPress)}
                accessibilityLabel={label}
                accessibilityRole="button"
              >
                <Icon size={20} color={colors.navy} />
                <Text style={styles.menuLabel}>{label}</Text>
                {badge ? <Badge label={String(badge)} variant="instituicao" /> : null}
              </TouchableOpacity>
            ))}

            {destaques.length > 0 ? (
              <>
                <View style={styles.divider} />
                <Text style={styles.secaoTitulo}>INSTITUIÇÕES EM DESTAQUE</Text>
                {destaques.map((inst) => (
                  <TouchableOpacity
                    key={inst.nome}
                    style={styles.menuItem}
                    activeOpacity={0.75}
                    onPress={() =>
                      ir((nav) =>
                        nav.navigate('PerfilPublicoInstituicao', {
                          nome: inst.nome,
                          slug: inst.slug,
                        }),
                      )
                    }
                    accessibilityLabel={`Ver ${inst.nome}`}
                    accessibilityRole="button"
                  >
                    <View style={styles.instAvatar}>
                      <Text style={styles.instSigla}>
                        {inst.nome.trim().charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.menuLabel} numberOfLines={1}>
                      {inst.nome}
                    </Text>
                    {inst.verificada ? (
                      <View style={styles.verifiedSeal}>
                        <Check size={9} color={colors.white} strokeWidth={3.5} />
                      </View>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </>
            ) : null}
          </ScrollView>

          <Text style={styles.versao}>Clareo Mobile v0.1.0</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.card,
    ...cardShadow,
    elevation: 8,
  },
  conteudo: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.highlight,
    padding: 16,
    gap: 4,
    marginBottom: 8,
  },
  fecharButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
    marginTop: 8,
  },
  email: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  secaoTitulo: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.placeholder,
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  instAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instSigla: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  verifiedSeal: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.link,
    alignItems: 'center',
    justifyContent: 'center',
  },
  versao: {
    fontSize: 10,
    color: colors.placeholder,
    textAlign: 'center',
    paddingVertical: 8,
  },
});
