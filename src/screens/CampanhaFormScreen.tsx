import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Ban,
  Banknote,
  Check,
  Heart,
  HeartHandshake,
  Info,
  MapPin,
  Save,
  Scale,
} from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import FormField from '../components/FormField';
import DatePickerField from '../components/DatePickerField';
import ImagePickerField from '../components/ImagePickerField';
import CategoryPicker from '../components/CategoryPicker';
import PrimaryButton from '../components/PrimaryButton';
import StatsPanel from '../components/StatsPanel';
import { colors, radius, typography } from '../theme';
import type { Campanha, CategoriaCampanha, Instituicao, Usuario } from '../types/models';
import { generateId, getInstituicao, getUsuario } from '../services/storage';
import {
  getCampanhaById,
  siglaFromNome,
  upsertCampanha,
} from '../services/campanhas';
import {
  formatCurrencyBRL,
  formatDateBR,
  maskCurrencyBRInput,
  parseCurrencyBR,
  parseDateBR,
} from '../services/formatters';
import { useSession } from '../services/session';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CampanhaForm'>;

type FieldKey = 'titulo' | 'descricaoCurta' | 'categoria' | 'meta' | 'dataFim' | 'geral';
type FormErrors = Partial<Record<FieldKey, string>>;

const DESCRICAO_CURTA_MAX = 120;
const DESCRICAO_MAX = 1000;

const AVISO_ISENCAO_CPF =
  'Vaquinhas pessoais (CPF) são isentas das exigências do Marco Regulatório das OSCs (Lei 13.019/2014). Você responde civilmente pelo uso dos valores arrecadados.';
const AVISO_MROSC_CNPJ =
  'Campanhas de instituições (CNPJ) seguem o Marco Regulatório das Organizações da Sociedade Civil (Lei 13.019/2014): CNPJ ativo, transparência pública e prestação de contas.';
const TERMO_RESPONSABILIDADE_CNPJ =
  'Declaro que esta instituição é uma organização da sociedade civil sem fins lucrativos e me comprometo com a transparência e a prestação de contas previstas na Lei 13.019/2014.';

export default function CampanhaFormScreen({ route, navigation }: Props) {
  const campanhaId = route.params?.campanhaId;
  const isEdicao = !!campanhaId;
  const { session } = useSession();
  const isPessoal = session?.tipoUsuario !== 'institucional';

  const [loaded, setLoaded] = useState(false);
  const [existente, setExistente] = useState<Campanha | null>(null);
  const [instituicao, setInstituicao] = useState<Instituicao | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aceitouTermo, setAceitouTermo] = useState(false);

  const [imagemUri, setImagemUri] = useState<string | null>(null);
  const [titulo, setTitulo] = useState('');
  const [descricaoCurta, setDescricaoCurta] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState<CategoriaCampanha | null>(null);
  const [meta, setMeta] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [inst, user] = await Promise.all([getInstituicao(), getUsuario()]);
      if (!active) return;
      setInstituicao(inst);
      setUsuario(user);

      if (campanhaId) {
        const c = await getCampanhaById(campanhaId);
        if (!active) return;
        if (c) {
          setExistente(c);
          setImagemUri(c.imagemUri ?? null);
          setTitulo(c.titulo);
          setDescricaoCurta(c.descricaoCurta ?? '');
          setDescricao(c.descricao ?? '');
          setCategoria(c.categoria ?? null);
          setMeta(c.metaValor ? maskCurrencyBRInput(String(Math.round(c.metaValor * 100))) : '');
          setDataFim(c.dataFim ? formatDateBR(c.dataFim) : '');
          setCidade(c.cidade ?? '');
          setUf(c.uf ?? '');
          // edição: o termo já foi aceito na publicação
          setAceitouTermo(!!c.termoAceitoEm);
        }
      } else {
        const origem = isPessoal ? user : inst;
        setCidade(origem?.cidade ?? '');
        setUf(origem?.uf ?? '');
        if (isPessoal) setCategoria('VAQUINHA');
      }
      if (active) setLoaded(true);
    })();
    return () => {
      active = false;
    };
  }, [campanhaId, isPessoal]);

  const validate = useCallback((): FormErrors => {
    const e: FormErrors = {};
    if (!titulo.trim()) e.titulo = 'Informe o título da campanha.';
    if (!descricaoCurta.trim()) e.descricaoCurta = 'Informe uma descrição curta.';
    if (!categoria) e.categoria = 'Selecione uma categoria.';
    if (parseCurrencyBR(meta) <= 0) e.meta = 'Informe uma meta maior que zero.';
    const fim = parseDateBR(dataFim);
    if (!fim) {
      e.dataFim = 'Informe a data de encerramento.';
    } else {
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      if (fim.getTime() < hoje.getTime()) e.dataFim = 'A data não pode estar no passado.';
    }
    return e;
  }, [titulo, descricaoCurta, categoria, meta, dataFim]);

  const handleSave = useCallback(async () => {
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const criadorAtual = isPessoal ? usuario : instituicao;
    if (!criadorAtual) {
      Alert.alert(
        'Perfil incompleto',
        isPessoal
          ? 'Complete os dados do seu perfil antes de publicar uma vaquinha.'
          : 'Complete os dados da instituição antes de publicar uma campanha.',
      );
      return;
    }
    if (!isPessoal && !isEdicao && !aceitouTermo) return;

    setSaving(true);
    try {
      const fim = parseDateBR(dataFim);
      const apoiadoresAnteriores =
        existente?.criador?.apoiadores ?? existente?.instituicao?.apoiadores ?? 0;
      const campanha: Campanha = {
        ...existente,
        id: existente?.id ?? generateId(),
        tipo: isPessoal ? 'vaquinha' : 'campanha',
        instituicaoId: isPessoal ? undefined : instituicao?.id,
        usuarioId: isPessoal ? usuario?.id : undefined,
        titulo: titulo.trim(),
        descricaoCurta: descricaoCurta.trim(),
        descricao: descricao.trim() || undefined,
        categoria: categoria ?? undefined,
        imagemUri,
        metaValor: parseCurrencyBR(meta),
        valorArrecadado: existente?.valorArrecadado ?? 0,
        qtdApoiadores: existente?.qtdApoiadores ?? 0,
        dataFim: fim ? fim.toISOString() : undefined,
        // campanhas do app calculam os dias a partir de dataFim
        diasRestantes: undefined,
        cidade: cidade.trim() || null,
        uf: uf.trim().toUpperCase() || null,
        status: existente?.status ?? 'em_andamento',
        destaque: existente?.destaque ?? false,
        instituicao: undefined,
        criador: isPessoal
          ? {
              tipo: 'pessoa_fisica',
              nome: usuario?.nomeCompleto ?? '',
              sigla: siglaFromNome(usuario?.nomeCompleto ?? ''),
              apoiadores: apoiadoresAnteriores,
              logoUri: usuario?.fotoUri ?? null,
            }
          : {
              tipo: 'instituicao',
              nome: instituicao?.nome ?? '',
              sigla: siglaFromNome(instituicao?.nome ?? ''),
              apoiadores: apoiadoresAnteriores,
              logoUri: instituicao?.logoUri ?? null,
              cnpj: instituicao?.cnpj,
              verificada: instituicao?.verificada ?? false,
            },
        termoAceitoEm: isPessoal
          ? undefined
          : existente?.termoAceitoEm ?? new Date().toISOString(),
      };
      await upsertCampanha(campanha);
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a campanha. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }, [
    validate,
    isPessoal,
    isEdicao,
    aceitouTermo,
    instituicao,
    usuario,
    existente,
    titulo,
    descricaoCurta,
    descricao,
    categoria,
    imagemUri,
    meta,
    dataFim,
    cidade,
    uf,
    navigation,
  ]);

  const handleEncerrar = useCallback(() => {
    if (!existente) return;
    Alert.alert(
      isPessoal ? 'Encerrar vaquinha' : 'Encerrar campanha',
      isPessoal
        ? 'A vaquinha sairá do feed e não poderá receber novas doações. Deseja continuar?'
        : 'A campanha sairá do feed e não poderá receber novas doações. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Encerrar',
          style: 'destructive',
          onPress: async () => {
            await upsertCampanha({ ...existente, status: 'encerrada' });
            navigation.goBack();
          },
        },
      ],
    );
  }, [existente, isPessoal, navigation]);

  if (!loaded) return <ScreenScaffold bottomNavActive="perfil" />;

  const tituloTela = isPessoal
    ? isEdicao
      ? 'Editar Vaquinha'
      : 'Nova Vaquinha'
    : isEdicao
      ? 'Editar Campanha'
      : 'Nova Campanha';
  const termoPendente = !isPessoal && !isEdicao && !aceitouTermo;

  return (
    <ScreenScaffold bottomNavActive="perfil">
      <BackTitle title={tituloTela} />

      {isPessoal ? (
        <View style={styles.legalCard}>
          <Info size={18} color={colors.navy} style={styles.legalIcon} />
          <Text style={styles.legalText}>{AVISO_ISENCAO_CPF}</Text>
        </View>
      ) : (
        <View style={styles.legalCard}>
          <Scale size={18} color={colors.navy} style={styles.legalIcon} />
          <Text style={styles.legalText}>{AVISO_MROSC_CNPJ}</Text>
        </View>
      )}

      <ImagePickerField label="Imagem de capa" uri={imagemUri} onPick={setImagemUri} />

      {isEdicao && existente ? (
        <View style={styles.resumo}>
          <StatsPanel
            items={[
              {
                icon: <Heart size={20} color={colors.navy} fill={colors.navy} />,
                value: formatCurrencyBRL(existente.valorArrecadado),
                label: 'Arrecadado',
              },
              {
                icon: <HeartHandshake size={20} color={colors.navy} />,
                value: String(existente.qtdApoiadores ?? 0),
                label: 'Apoiadores',
              },
            ]}
          />
          <Text style={styles.resumoHint}>
            Arrecadação e apoiadores são atualizados pelas doações.
          </Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Sobre a campanha</Text>
      <FormField
        label="Título"
        value={titulo}
        onChangeText={setTitulo}
        placeholder="Ex.: Reforma do ginásio da escola"
        autoCapitalize="sentences"
        maxLength={60}
        error={errors.titulo}
      />
      <FormField
        label="Descrição curta"
        value={descricaoCurta}
        onChangeText={setDescricaoCurta}
        placeholder="Resumo que aparece nos cards do feed"
        multiline
        maxLength={DESCRICAO_CURTA_MAX}
        footer={`${descricaoCurta.length}/${DESCRICAO_CURTA_MAX}`}
        error={errors.descricaoCurta}
      />
      <FormField
        label="Descrição completa (opcional)"
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Conte a história e os detalhes da campanha"
        multiline
        maxLength={DESCRICAO_MAX}
        footer={`${descricao.length}/${DESCRICAO_MAX}`}
      />
      <View style={styles.categoriaField}>
        <Text style={styles.label}>Categoria</Text>
        <CategoryPicker value={categoria} onChange={setCategoria} error={errors.categoria} />
      </View>

      <Text style={styles.sectionTitle}>Meta e prazo</Text>
      <FormField
        label="Meta (R$)"
        value={meta}
        onChangeText={(t) => setMeta(maskCurrencyBRInput(t))}
        placeholder="R$ 0,00"
        keyboardType="number-pad"
        icon={Banknote}
        error={errors.meta}
      />
      <DatePickerField
        label="Data de encerramento"
        value={dataFim}
        onChange={setDataFim}
        minimumDate={new Date()}
        error={errors.dataFim}
      />

      <Text style={styles.sectionTitle}>Localização</Text>
      <View style={styles.locationRow}>
        <View style={styles.locationCity}>
          <FormField
            label="Cidade"
            value={cidade}
            onChangeText={setCidade}
            placeholder="Cidade"
            icon={MapPin}
            autoCapitalize="words"
          />
        </View>
        <View style={styles.locationUf}>
          <FormField
            label="UF"
            value={uf}
            onChangeText={(t) => setUf(t.toUpperCase())}
            placeholder="UF"
            autoCapitalize="characters"
            maxLength={2}
          />
        </View>
      </View>

      {!isPessoal && !isEdicao ? (
        <TouchableOpacity
          style={styles.termoRow}
          activeOpacity={0.75}
          onPress={() => setAceitouTermo((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: aceitouTermo }}
          accessibilityLabel="Termo de responsabilidade legal"
        >
          <View style={[styles.checkbox, aceitouTermo && styles.checkboxAtivo]}>
            {aceitouTermo ? <Check size={14} color={colors.white} strokeWidth={3.5} /> : null}
          </View>
          <Text style={styles.termoText}>{TERMO_RESPONSABILIDADE_CNPJ}</Text>
        </TouchableOpacity>
      ) : null}

      <PrimaryButton
        title={
          saving
            ? 'Salvando…'
            : isEdicao
              ? 'Salvar alterações'
              : isPessoal
                ? 'Publicar vaquinha'
                : 'Publicar campanha'
        }
        icon={Save}
        onPress={handleSave}
        disabled={termoPendente}
      />
      {termoPendente ? (
        <Text style={styles.termoHint}>Aceite o termo de responsabilidade para publicar.</Text>
      ) : null}
      {isEdicao ? (
        <PrimaryButton
          title={isPessoal ? 'Encerrar vaquinha' : 'Encerrar campanha'}
          icon={Ban}
          variant="dangerOutline"
          onPress={handleEncerrar}
        />
      ) : null}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  resumo: {
    gap: 6,
  },
  resumoHint: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  sectionTitle: {
    ...typography.sectionTitle,
    marginTop: 8,
  },
  label: {
    ...typography.label,
  },
  categoriaField: {
    gap: 6,
  },
  locationRow: {
    flexDirection: 'row',
    gap: 12,
  },
  locationCity: {
    flex: 1,
  },
  locationUf: {
    width: 90,
  },
  legalCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.highlight,
    borderRadius: radius.cardSmall,
    padding: 12,
    gap: 10,
  },
  legalIcon: {
    marginTop: 1,
  },
  legalText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.navy,
  },
  termoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxAtivo: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  termoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  termoHint: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: -4,
  },
});
