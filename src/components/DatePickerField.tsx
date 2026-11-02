import React, { useCallback, useState } from 'react';
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Calendar, ChevronDown } from 'lucide-react-native';
import FormField from './FormField';
import { colors, radius } from '../theme';
import { formatDateBR, parseDateBR } from '../services/formatters';

type DatePickerFieldProps = {
  label: string;
  /** dd/mm/aaaa */
  value?: string;
  onChange: (valueBR: string) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
  placeholder?: string;
};

export default function DatePickerField({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
  error,
  placeholder = 'dd/mm/aaaa',
}: DatePickerFieldProps) {
  const [visible, setVisible] = useState(false);
  const dateValue = parseDateBR(value);

  const handleChange = useCallback(
    (event: DateTimePickerEvent, date?: Date) => {
      if (Platform.OS === 'android') setVisible(false);
      if (event.type === 'set' && date) onChange(formatDateBR(date));
    },
    [onChange],
  );

  return (
    <View>
      <FormField
        label={label}
        value={value}
        placeholder={placeholder}
        icon={Calendar}
        rightAccessory={<ChevronDown size={18} color={colors.navy} />}
        onPress={() => setVisible(true)}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {visible && Platform.OS === 'android' ? (
        <DateTimePicker
          value={dateValue ?? new Date()}
          mode="date"
          display="default"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={handleChange}
        />
      ) : null}

      {visible && Platform.OS === 'ios' ? (
        <Modal transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <DateTimePicker
                value={dateValue ?? new Date()}
                mode="date"
                display="spinner"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={handleChange}
                style={styles.pickerIos}
              />
              <TouchableOpacity
                style={styles.confirm}
                activeOpacity={0.8}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.confirmText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  error: {
    fontSize: 11,
    color: colors.danger,
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(27, 58, 92, 0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    padding: 16,
  },
  pickerIos: {
    alignSelf: 'center',
  },
  confirm: {
    marginTop: 8,
    height: 44,
    borderRadius: radius.input,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
});
