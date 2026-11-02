import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Link as LinkIcon, Mail, Phone, Save } from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import FormField from '../components/FormField';
import ImagePickerField from '../components/ImagePickerField';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, typography } from '../theme';
import type { Instituicao } from '../types/models';
import { buildInstituicao, getInstituicao, saveInstituicao } from '../services/storage';
import { maskCNPJ, maskPhone } from '../services/formatters';

const DESCRICAO_MAX = 500;

export default function EditarInstituicaoScreen() {
  const navigation = useNavigation();

  const [form, setForm] = useState<Instituicao | null>(null);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getInstituicao().then((i) => {
        if (active) setForm(buildInstituicao(i ?? {}));
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const update = useCallback(<K extends keyof Instituicao>(key: K, value: Instituicao[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }, []);

  const handleChangeLogo = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;
    const logoUri = result.assets[0]?.uri;
    if (logoUri) update('logoUri', logoUri);
  }, [update]);

  const handleSave = useCallback(async () => {
    if (!form || saving) return;
    setSaving(true);
    try {
      await saveInstituicao(form);
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar as alterações. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }, [form, saving, navigation]);

  if (!form) return <ScreenScaffold bottomNavActive="perfil" />;

  return (
    <ScreenScaffold bottomNavActive="perfil">
      <BackTitle title="Editar Instituição" />

      <ImagePickerField
        label="Banner de capa"
        uri={form.bannerUri}
        onPick={(uri) => update('bannerUri', uri)}
        aspect={[3, 1]}
      />

      <View style={styles.identityCard}>
        <Avatar
          uri={form.logoUri}
          fallbackIcon="building"
          actionIcon="pencil"
          onActionPress={handleChangeLogo}
        />
        <View style={styles.identityInfo}>
          <Text
            style={[styles.identityName, !form.nome && styles.placeholderText]}
            numberOfLines={2}
          >
            {form.nome || 'Nome da instituição'}
          </Text>
          <Text style={[styles.identityCnpj, !form.cnpj && styles.placeholderText]} numberOfLines={1}>
            {form.cnpj ? `CNPJ ${form.cnpj}` : 'CNPJ não informado'}
          </Text>
          <Badge label="Instituição Parceira" variant="instituicao" />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Informações Básicas</Text>
      <FormField
        label="Nome da Instituição"
        value={form.nome}
        onChangeText={(t) => update('nome', t)}
        placeholder="Nome da instituição"
        autoCapitalize="words"
      />
      <FormField
        label="CNPJ"
        value={form.cnpj}
        onChangeText={(t) => update('cnpj', maskCNPJ(t))}
        placeholder="00.000.000/0000-00"
        keyboardType="number-pad"
      />
      <FormField
        label="Descrição"
        value={form.descricao}
        onChangeText={(t) => update('descricao', t)}
        placeholder="Conte a missão e o trabalho da instituição"
        multiline
        maxLength={DESCRICAO_MAX}
        footer={`${(form.descricao ?? '').length}/${DESCRICAO_MAX}`}
      />

      <Text style={styles.sectionTitle}>Informações de Contato</Text>
      <FormField
        label="E-mail"
        value={form.emailContato}
        onChangeText={(t) => update('emailContato', t)}
        placeholder="contato@instituicao.org"
        keyboardType="email-address"
        autoCapitalize="none"
        icon={Mail}
      />
      <FormField
        label="Telefone"
        value={form.telefone}
        onChangeText={(t) => update('telefone', maskPhone(t))}
        placeholder="(00) 00000-0000"
        keyboardType="phone-pad"
        icon={Phone}
      />
      <FormField
        label="Site (opcional)"
        value={form.site}
        onChangeText={(t) => update('site', t)}
        placeholder="https://www.instituicao.org"
        keyboardType="url"
        autoCapitalize="none"
        icon={LinkIcon}
      />

      <PrimaryButton
        title={saving ? 'Salvando…' : 'Salvar alterações'}
        icon={Save}
        onPress={handleSave}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    padding: 16,
    gap: 16,
  },
  identityInfo: {
    flex: 1,
    gap: 6,
  },
  identityName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.navy,
  },
  identityCnpj: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  placeholderText: {
    color: colors.placeholder,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    marginTop: 8,
  },
});
