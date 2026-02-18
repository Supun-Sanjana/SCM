import { CENTERS, GRADES, Student } from '@/constants/data';
import {
    Building2,
    GraduationCap,
    User,
    X,
} from 'lucide-react-native';
import React, { useState } from 'react';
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
const PRIMARY_LIGHT = '#EEF0FF';
const BG = '#F7F8FC';
const CARD_BG = '#FFFFFF';
const TEXT_PRIMARY = '#111827';
const TEXT_SECONDARY = '#6B7280';
const GREEN = '#10B981';
const RED = '#EF4444';
const BORDER = '#E5E7EB';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (student: Omit<Student, 'id'>) => void;
}

export default function AddStudentModal({ visible, onClose, onSave }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [selectedCenterId, setSelectedCenterId] = useState('');
  const [selectedGradeId, setSelectedGradeId] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');

  const availableGrades = GRADES.filter(g => g.centerId === selectedCenterId);

  const handleSave = () => {
    if (!name.trim() || !selectedCenterId || !selectedGradeId) return;
    onSave({
      name: name.trim(),
      centerId: selectedCenterId,
      gradeId: selectedGradeId,
      enrolled: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status,
      grade: 'N/A',
      email: email.trim(),
      phone: phone.trim(),
      whatsappNumber: whatsapp.trim(),
      parentContactNumber: parentContact.trim(),
      address: address.trim(),
      dob: dob.trim(),
      attendance: [],
      payment: [],
      tests: [],
    });
    // Reset
    setName(''); setEmail(''); setPhone(''); setWhatsapp(''); setParentContact('');
    setDob(''); setAddress(''); setSelectedCenterId(''); setSelectedGradeId(''); setStatus('Active');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
          <View style={styles.sheet}>
            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Add Student</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={20} color={TEXT_SECONDARY} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
              {/* Name */}
              <Text style={styles.label}>Full Name *</Text>
              <View style={styles.inputRow}>
                <User size={16} color={TEXT_SECONDARY} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter full name"
                  placeholderTextColor={TEXT_SECONDARY}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              {/* Email */}
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="student@email.com"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              {/* Phone */}
              <Text style={styles.label}>Phone</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="+1 555-000-0000"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />

              {/* WhatsApp */}
              <Text style={styles.label}>WhatsApp Number</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="+1 555-000-0000"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="phone-pad"
                value={whatsapp}
                onChangeText={setWhatsapp}
              />

              {/* Parent Contact */}
              <Text style={styles.label}>Parent Contact</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="+1 555-000-0000"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="phone-pad"
                value={parentContact}
                onChangeText={setParentContact}
              />

              {/* DOB */}
              <Text style={styles.label}>Date of Birth</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="e.g. Jan 1, 2015"
                placeholderTextColor={TEXT_SECONDARY}
                value={dob}
                onChangeText={setDob}
              />

              {/* Address */}
              <Text style={styles.label}>Address</Text>
              <TextInput
                style={[styles.input, styles.inputStandalone]}
                placeholder="Street, City"
                placeholderTextColor={TEXT_SECONDARY}
                value={address}
                onChangeText={setAddress}
              />

              {/* Center Picker */}
              <Text style={styles.label}>Center *</Text>
              <View style={styles.pickerGrid}>
                {CENTERS.map(c => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.chip, selectedCenterId === c.id && styles.chipActive]}
                    onPress={() => { setSelectedCenterId(c.id); setSelectedGradeId(''); }}
                  >
                    <Building2 size={12} color={selectedCenterId === c.id ? '#fff' : TEXT_SECONDARY} />
                    <Text style={[styles.chipText, selectedCenterId === c.id && styles.chipTextActive]}>
                      {c.name.split(' ')[0]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Grade Picker */}
              {selectedCenterId ? (
                <>
                  <Text style={styles.label}>Grade *</Text>
                  <View style={styles.pickerGrid}>
                    {availableGrades.map(g => (
                      <TouchableOpacity
                        key={g.id}
                        style={[styles.chip, selectedGradeId === g.id && styles.chipActive]}
                        onPress={() => setSelectedGradeId(g.id)}
                      >
                        <GraduationCap size={12} color={selectedGradeId === g.id ? '#fff' : TEXT_SECONDARY} />
                        <Text style={[styles.chipText, selectedGradeId === g.id && styles.chipTextActive]}>
                          {g.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              ) : null}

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
                  style={[styles.statusBtn, status === 'Inactive' && { backgroundColor: RED }]}
                  onPress={() => setStatus('Inactive')}
                >
                  <Text style={[styles.statusBtnText, status === 'Inactive' && { color: '#fff' }]}>Inactive</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, (!name.trim() || !selectedCenterId || !selectedGradeId) && styles.saveBtnDisabled]}
                onPress={handleSave}
              >
                <Text style={styles.saveText}>Add Student</Text>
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
  inputStandalone: { borderWidth: 1, borderColor: BORDER, borderRadius: 12, paddingHorizontal: 14, backgroundColor: BG, flex: undefined },
  pickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: BG, borderWidth: 1, borderColor: BORDER, gap: 4 },
  chipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY },
  chipTextActive: { color: '#fff' },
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
