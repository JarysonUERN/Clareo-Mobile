import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Building, Check, FlaskConical, HeartHandshake, User, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, cardShadow } from '../theme';
import { useSession } from '../services/session';
import { getCampanhas, getUsuario } from '../services/storage';
import { isBeneficiario } from '../services/beneficiario';
import {
  aplicarMockBeneficiarioCpf,
  aplicarMockPerfilCnpj,
  aplicarMockPerfilCpf,
} from '../mocks/perfis.mock';

type MockKey = 'cpf' | 'beneficiario' | 'cnpj';

const OPCOES: {
  key: MockKey;
  titulo: string;
  descricao: string;
  Icon: typeof User;
}[] = [
  {
    key: 'cpf',
    titulo: 'Perfil Pessoal',
    descricao: 'Doador · CPF',
    Icon: User,
  },
  {
    key: 'beneficiario',
    titulo: 'Beneficiário',
    descricao: 'CPF + vaquinha ativa',
    Icon: HeartHandshake,
  },
  {
    key: 'cnpj',
    titulo: 'Institucional',
    descricao: 'Instituição · CNPJ',
    Icon: Building,
  },
];

/**
 * Painel admin flutuante (somente para desenvolvimento/demo): aplica um dos
 * mocks de perfil definidos em src/mocks/perfis.mock.ts e faz signIn com a
 * sessão correspondente.
 */
export default function AdminFloatingPanel() {
  const insets = useSafeAreaInsets();
  const { session, signIn } = useSession();
  const [open, setOpen] = useState(false);
  const [applying, setApplying] = useState<MockKey | null>(null);
  const [beneficiarioAtivo, setBeneficiarioAtivo] = useState(false);

  // distingue as duas opções CPF: doador puro vs beneficiário (vaquinha ativa)
  useEffect(() => {
    if (!open || session?.tipoUsuario !== 'doador') {
      setBeneficiarioAtivo(false);
      return;
    }
    let active = true;
    Promise.all([getUsuario(), getCampanhas()]).then(([usuario, campanhas]) => {
      if (active) setBeneficiarioAtivo(isBeneficiario(campanhas, usuario?.id));
    });
    return () => {
      active = false;
    };
  }, [open, session?.tipoUsuario]);

  const aplicar = useCallback(
    async (key: MockKey) => {
      if (applying) return;
      setApplying(key);
      try {
        const sessao =
          key === 'cpf'
            ? await aplicarMockPerfilCpf()
            : key === 'beneficiario'
              ? await aplicarMockBeneficiarioCpf()
              : await aplicarMockPerfilCnpj();
        await signIn(sessao);
        setOpen(false);
      } catch {
        Alert.alert('Painel Admin', 'Não foi possível aplicar o mock selecionado.');
      } finally {
        setApplying(null);
      }
    },
    [applying, signIn],
  );

  // Fica acima da BottomNavBar (arco + barra + safe area)
  const bottomOffset = Math.max(insets.bottom, 10) + 96;

  const isAtivo = (key: MockKey): boolean => {
    if (session?.tipoUsuario === 'institucional') return key === 'cnpj';
    if (session?.tipoUsuario === 'doador') {
      return key === 'beneficiario' ? beneficiarioAtivo : key === 'cpf' && !beneficiarioAtivo;
    }
    return false;
  };

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {open ? (
        <View style={[styles.panel, { bottom: bottomOffset + 60 }]}>
          <View style={styles.header}>
            <Text style={styles.title}>Painel Admin</Text>
            <TouchableOpacity
              onPress={() => setOpen(false)}
              accessibilityLabel="Fechar painel admin"
              accessibilityRole="button"
              hitSlop={8}
            >
              <X size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>Aplicar mock de perfil</Text>

          {OPCOES.map(({ key, titulo, descricao, Icon }) => {
            const ativo = isAtivo(key);
            const carregando = applying === key;
            return (
              <TouchableOpacity
                key={key}
                style={[styles.option, ativo && styles.optionAtivo]}
                activeOpacity={0.8}
                onPress={() => void aplicar(key)}
                disabled={applying !== null}
                accessibilityLabel={`Aplicar mock ${titulo}`}
                accessibilityRole="button"
              >
                <View style={[styles.optionIconWrap, ativo && styles.optionIconWrapAtivo]}>
                  <Icon size={18} color={ativo ? colors.white : colors.navy} />
                </View>
                <View style={styles.optionTextos}>
                  <Text style={styles.optionTitulo}>{titulo}</Text>
                  <Text style={styles.optionDescricao}>{descricao}</Text>
                </View>
                {carregando ? (
                  <ActivityIndicator size="small" color={colors.navy} />
                ) : ativo ? (
                  <Check size={18} color={colors.navy} />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.fab, { bottom: bottomOffset }]}
        activeOpacity={0.85}
        onPress={() => setOpen((v) => !v)}
        accessibilityLabel="Abrir painel admin"
        accessibilityRole="button"
      >
        <FlaskConical size={22} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
    elevation: 6,
  },
  panel: {
    position: 'absolute',
    right: 16,
    width: 250,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 16,
    ...cardShadow,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.cardSmall,
    padding: 10,
    marginBottom: 8,
    backgroundColor: colors.card,
  },
  optionAtivo: {
    borderColor: colors.navy,
    backgroundColor: colors.cardAlt,
  },
  optionIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  optionIconWrapAtivo: {
    backgroundColor: colors.navy,
  },
  optionTextos: {
    flex: 1,
  },
  optionTitulo: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  optionDescricao: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
});
