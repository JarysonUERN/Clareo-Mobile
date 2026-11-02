import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon } from 'lucide-react-native';
import { colors, radius, typography } from '../theme';

type ImagePickerFieldProps = {
  label: string;
  uri?: string | null;
  onPick: (uri: string) => void;
  error?: string;
  aspect?: [number, number];
};

export default function ImagePickerField({
  label,
  uri,
  onPick,
  error,
  aspect = [16, 9],
}: ImagePickerFieldProps) {
  const handlePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect,
      quality: 0.8,
    });
    if (result.canceled) return;
    const picked = result.assets[0]?.uri;
    if (picked) onPick(picked);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TouchableOpacity style={styles.field} activeOpacity={0.8} onPress={handlePick}>
          {uri ? (
            <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={styles.fallback}>
              <ImageIcon size={30} color={colors.navy} />
              <Text style={styles.fallbackText}>Adicionar imagem de capa</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          activeOpacity={0.85}
          onPress={handlePick}
          accessibilityLabel="Trocar imagem de capa"
        >
          <Camera size={14} color={colors.white} />
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    ...typography.label,
  },
  field: {
    height: 150,
    borderRadius: 16,
    backgroundColor: colors.highlight,
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fallbackText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actionButton: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: colors.white,
  },
  error: {
    fontSize: 11,
    color: colors.danger,
    marginTop: 2,
  },
});
