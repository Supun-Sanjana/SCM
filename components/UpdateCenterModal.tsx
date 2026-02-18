import { Center, CENTERS } from '@/constants/data';
import { Building2, MapPin, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const PRIMARY = '#5B5FEF';
const BG = '#F7F8FC';
const CARD_BG = '#FFFFFF';
const TEXT_PRIMARY = '#111827';
const TEXT_SECONDARY = '#6B7280';
const GREEN = '#10B981';
const AMBER = '#F59E0B';
const BORDER = '#E5E7EB';

interface Props {
  visible: boolean;
  center: Center;
  onClose: () => void;
  onSave: (updated: Center) => void;
}

export default function UpdateCenterModal({ visible, center, onClose, onSave }: Props) {
  const [centerName, setCenterName] = useState(center.name);
  const [centerLocation, setCenterLocation] = useState(center.location);
  const [capacity, setCapacity] = useState(String(center.capacity));
  const [feePerMonth, setFeePerMonth] = useState(String(center.feePerMonth));
  const [status, setStatus] = useState<'Active' | 'Pending'>(
    center.status === 'Inactive' ? 'Pending' : center.status as 'Active' | 'Pending'
  );

  // Sync fields when center prop changes
  useEffect(() => {
    setCenterName(center.name);
    setCenterLocation(center.location);
    setCapacity(String(center.capacity));
    setFeePerMonth(String(center.feePerMonth));
    setStatus(center.status === 'Inactive' ? 'Pending' : center.status as 'Active' | 'Pending');
  }, [center.id, visible]);

  const handleSave = () => {
    if (!centerName.trim() || !centerLocation.trim()) return;
    const updated: Center = {
      ...center,
      name: centerName.trim(),
      location: centerLocation.trim(),
      capacity: parseInt(capacity) || center.capacity,
      feePerMonth: parseInt(feePerMonth) || center.feePerMonth,
      status,
    };
    // Mutate the shared CENTERS array so the list screen reflects the change
    const idx = CENTERS.findIndex(c => c.id === center.id);
    if (idx !== -1) Object.assign(CENTERS[idx], updated);
    onSave(updated);
    onClose();
  };

  const canSave = centerName.trim() && centerLocation.trim();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
          <View style={styles.sheet}>
            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Edit Center</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={20} color={TEXT_SECONDARY} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
              {/* Center Name */}
              <Text style={styles.label}>Center Name *</Text>
              <View style={styles.inputRow}>
                <Building2 size={16} color={TEXT_SECONDARY} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Downtown Center"
                  placeholderTextColor={TEXT_SECONDARY}
                  value={centerName}
                  onChangeText={setCenterName}
                />
              </View>

              {/* Location */}
              <Text style={styles.label}>Location *</Text>
              <View style={styles.inputRow}>
                <MapPin size={16} color={TEXT_SECONDARY} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Main St, Block 5"
                  placeholderTextColor={TEXT_SECONDARY}
                  value={centerLocation}
                  onChangeText={setCenterLocation}
                />
              </View>

              {/* Capacity */}
              <Text style={styles.label}>Capacity</Text>
              <TextInput
                style={styles.inputStandalone}
                placeholder="e.g. 200"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="number-pad"
                value={capacity}
                onChangeText={setCapacity}
              />

              {/* Default Fee */}
              <Text style={styles.label}>Default Monthly Fee (Rs.)</Text>
              <TextInput
                style={styles.inputStandalone}
                placeholder="e.g. 5000"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="number-pad"
                value={feePerMonth}
                onChangeText={setFeePerMonth}
              />

              {/* Status */}
              <Text style={styles.label}>Status</Text>
              <View style={styles.statusRow}>
                <TouchableOpacity
                  style={[styles.statusBtn, status === 'Active' && { backgroundColor: GREEN }]}
                  onPress={() => setStatus('Active')}
                >
                  <Text style={[styles.statusBtnText, status === 'Active' && { color: '#fff' }]}>Active</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.statusBtn, status === 'Pending' && { backgroundColor: AMBER }]}
                  onPress={() => setStatus('Pending')}
                >
                  <Text style={[styles.statusBtnText, status === 'Pending' && { color: '#fff' }]}>Pending</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
                onPress={handleSave}
              >
                <Text style={styles.saveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  kav: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: CARD_BG,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  handle: { width: 40, height: 4, backgroundColor: BORDER, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 20, paddingBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 6, marginTop: 14 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: BORDER, borderRadius: 12, paddingHorizontal: 12, backgroundColor: BG },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, height: 46, fontSize: 14, color: TEXT_PRIMARY },
  inputStandalone: { borderWidth: 1, borderColor: BORDER, borderRadius: 12, paddingHorizontal: 14, height: 46, fontSize: 14, color: TEXT_PRIMARY, backgroundColor: BG },
  statusRow: { flexDirection: 'row', gap: 10 },
  statusBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: BG, borderWidth: 1, borderColor: BORDER, alignItems: 'center' },
  statusBtnText: { fontSize: 14, fontWeight: '600', color: TEXT_SECONDARY },
  actions: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: BG, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  cancelText: { fontSize: 15, fontWeight: '700', color: TEXT_SECONDARY },
  saveBtn: { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: PRIMARY, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
