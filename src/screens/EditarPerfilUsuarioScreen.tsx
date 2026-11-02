import React, { useCallback, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Heart, MapPin, Phone, Save } from 'lucide-react-native';
import ScreenScaffold from '../components/ScreenScaffold';
import BackTitle from '../components/BackTitle';
import Avatar from '../components/Avatar';
import FormField from '../components/FormField';
import DatePickerField from '../components/DatePickerField';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius, typography } from '../theme';
import type { Usuario } from '../types/models';
import { buildUsuario, getUsuario, saveUsuario } from '../services/storage';
import { maskPhone } from '../services/formatters';

export default function EditarPerfilUsuarioScreen() {
  const navigation = useNavigation();

  const [form, setForm] = useState<Usuario | null>(null);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getUsuario().then((u) => {
        if (active) setForm(buildUsuario(u ?? {}));
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const update = useCallback(<K extends keyof Usuario>(key: K, value: Usuario[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }, []);

  const handleChangePhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;
    const fotoUri = result.assets[0]?.uri;
    if (fotoUri) update('fotoUri', fotoUri);
  }, [update]);

  const handleSave = useCallback(async () => {
    if (!form || saving) return;
    setSaving(true);
    try {
      await saveUsuario(form);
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
      <BackTitle title="Editar Perfil" />

      <View style={styles.photoCard}>
        <Avatar
          uri={form.fotoUri}
          fallbackIcon="user"
          actionIcon="pencil"
          onActionPress={handleChangePhoto}
        />
        <View style={styles.photoInfo}>
          <TouchableOpacity style={styles.photoButton} activeOpacity={0.8} onPress={handleChangePhoto}>
            <Camera size={16} color={colors.navy} style={styles.photoButtonIcon} />
            <Text style={styles.photoButtonText}>Alterar foto</Text>
          </TouchableOpacity>
          <Text style={styles.photoHint}>
            Use uma foto clara e recente para que as instituições possam te reconhecer.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Informações Pessoais</Text>
      <FormField
        label="Nome completo"
        value={form.nomeCompleto}
        onChangeText={(t) => update('nomeCompleto', t)}
        placeholder="Seu nome completo"
        autoCapitalize="words"
      />
      <FormField
        label="E-mail"
        value={form.email}
        onChangeText={(t) => update('email', t)}
        placeholder="seu@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <FormField
        label="Telefone"
        value={form.telefone}
        onChangeText={(t) => update('telefone', maskPhone(t))}
        placeholder="(00) 00000-0000"
        keyboardType="phone-pad"
        icon={Phone}
      />
      <DatePickerField
        label="Data de nascimento"
        value={form.dataNascimento}
        onChange={(br) => update('dataNascimento', br)}
        maximumDate={new Date()}
      />

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Endereço</Text>
        <Text style={styles.sectionSuffix}>(opcional)</Text>
      </View>
      <FormField
        label="Cidade"
        value={form.cidade}
        onChangeText={(t) => update('cidade', t)}
        placeholder="Cidade - UF"
        icon={MapPin}
        autoCapitalize="words"
      />

      <Text style={styles.sectionTitle}>Preferências</Text>
      <View style={styles.preferencesCard}>
        <Heart size={22} color={colors.navy} style={styles.preferencesIcon} />
        <View style={styles.preferencesBody}>
          <Text style={styles.preferencesTitle}>Receber novidades</Text>
          <Text style={styles.preferencesText}>
            Fique por dentro de novas campanhas e doações.
          </Text>
        </View>
        <Switch
          value={!!form.receberNovidades}
          onValueChange={(v) => update('receberNovidades', v)}
          trackColor={{ false: colors.border, true: colors.navy }}
          thumbColor={colors.white}
        />
      </View>

      <PrimaryButton
        title={saving ? 'Salvando…' : 'Salvar alterações'}
        icon={Save}
        onPress={handleSave}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  photoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 16,
  },
  photoInfo: {
    flex: 1,
    gap: 8,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.badgeDoadorBg,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  photoButtonIcon: {
    marginRight: 6,
  },
  photoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.navy,
  },
  photoHint: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    marginTop: 8,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  sectionSuffix: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  preferencesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    borderRadius: radius.card,
    padding: 16,
    gap: 12,
  },
  preferencesIcon: {
    marginRight: 2,
  },
  preferencesBody: {
    flex: 1,
    gap: 2,
  },
  preferencesTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.navy,
  },
  preferencesText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
