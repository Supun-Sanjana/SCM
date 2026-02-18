import UpdateCenterModal from '@/components/UpdateCenterModal';
import {
  CENTER_TESTS,
  Center,
  Status,
  addCenterTest,
  getCenterById,
  getGradeFee,
  getGradesByCenterId,
  getStudentCount,
  getStudentsByGradeId,
  removeCenterTest,
  setGradeFee,
} from '@/constants/data';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Banknote,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#5B5FEF';
const PRIMARY_LIGHT = '#EEF0FF';
const BG = '#F7F8FC';
const CARD_BG = '#FFFFFF';
const TEXT_PRIMARY = '#111827';
const TEXT_SECONDARY = '#6B7280';
const GREEN = '#10B981';
const GREEN_LIGHT = '#ECFDF5';
const RED = '#EF4444';
const AMBER = '#F59E0B';
const BORDER = '#E5E7EB';

const GRADE_COLORS = ['#5B5FEF', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

const TABS = ['Grades', 'Tests'] as const;
type Tab = typeof TABS[number];

// ─── Add Test Modal ───────────────────────────────────────────────────────────

function AddTestModal({
  visible,
  centerId,
  grades,
  onClose,
  onAdd,
}: {
  visible: boolean;
  centerId: string;
  grades: { id: string; name: string }[];
  onClose: () => void;
  onAdd: () => void;
}) {
  const [title, setTitle] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedGradeId, setSelectedGradeId] = useState<string | undefined>(undefined);

  const handleAdd = () => {
    if (!title.trim()) return;
    addCenterTest({
      centerId,
      gradeId: selectedGradeId,
      title: title.trim(),
      totalMarks: parseInt(totalMarks) || 100,
      date,
    });
    onAdd();
    setTitle(''); setTotalMarks('100');
    setDate(new Date().toISOString().split('T')[0]);
    setSelectedGradeId(undefined);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={mStyles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={mStyles.kav}>
          <View style={mStyles.sheet}>
            <View style={mStyles.handle} />
            <View style={mStyles.header}>
              <Text style={mStyles.title}>Add Test</Text>
              <TouchableOpacity style={mStyles.closeBtn} onPress={onClose}>
                <X size={20} color={TEXT_SECONDARY} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={mStyles.body}>
              <Text style={mStyles.label}>Test Title *</Text>
              <TextInput style={mStyles.input} placeholder="e.g. Mid-Term Math" placeholderTextColor={TEXT_SECONDARY} value={title} onChangeText={setTitle} />

              <Text style={mStyles.label}>Total Marks</Text>
              <TextInput style={mStyles.input} placeholder="100" placeholderTextColor={TEXT_SECONDARY} keyboardType="number-pad" value={totalMarks} onChangeText={setTotalMarks} />

              <Text style={mStyles.label}>Date (YYYY-MM-DD)</Text>
              <TextInput style={mStyles.input} placeholder="2025-02-20" placeholderTextColor={TEXT_SECONDARY} value={date} onChangeText={setDate} />

              <Text style={mStyles.label}>Grade (leave empty = all grades)</Text>
              <View style={mStyles.chipRow}>
                <TouchableOpacity
                  style={[mStyles.chip, selectedGradeId === undefined && mStyles.chipActive]}
                  onPress={() => setSelectedGradeId(undefined)}
                >
                  <Text style={[mStyles.chipText, selectedGradeId === undefined && mStyles.chipTextActive]}>All Grades</Text>
                </TouchableOpacity>
                {grades.map(g => (
                  <TouchableOpacity
                    key={g.id}
                    style={[mStyles.chip, selectedGradeId === g.id && mStyles.chipActive]}
                    onPress={() => setSelectedGradeId(g.id)}
                  >
                    <Text style={[mStyles.chipText, selectedGradeId === g.id && mStyles.chipTextActive]}>{g.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={mStyles.actions}>
              <TouchableOpacity style={mStyles.cancelBtn} onPress={onClose}>
                <Text style={mStyles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[mStyles.saveBtn, !title.trim() && { opacity: 0.5 }]} onPress={handleAdd}>
                <Text style={mStyles.saveText}>Add Test</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const mStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  kav: { flex: 1, justifyContent: 'flex-end' },
  sheet: { backgroundColor: CARD_BG, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
  handle: { width: 40, height: 4, backgroundColor: BORDER, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 20, paddingBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 6, marginTop: 14 },
  input: { borderWidth: 1, borderColor: BORDER, borderRadius: 12, paddingHorizontal: 14, height: 46, fontSize: 14, color: TEXT_PRIMARY, backgroundColor: BG },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: BG, borderWidth: 1, borderColor: BORDER },
  chipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY },
  chipTextActive: { color: '#fff' },
  actions: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: BG, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  cancelText: { fontSize: 15, fontWeight: '700', color: TEXT_SECONDARY },
  saveBtn: { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: PRIMARY, alignItems: 'center' },
  saveText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function CenterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const center = getCenterById(id);
  const grades = getGradesByCenterId(id);
  const studentCount = getStudentCount(id);

  const [activeTab, setActiveTab] = useState<Tab>('Grades');
  const [showAddTest, setShowAddTest] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editingFeeGradeId, setEditingFeeGradeId] = useState<string | null>(null);
  const [feeInput, setFeeInput] = useState('');
  const [centerData, setCenterData] = useState<Center>(center ?? { id: '', name: '', location: '', status: 'Active', capacity: 0, feePerMonth: 0 });
  const [centerStatus, setCenterStatus] = useState<Status>(center?.status ?? 'Active');
  const [, forceUpdate] = useState(0);

  if (!center) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerView}>
          <Text style={styles.notFound}>Center not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const fillPct = Math.round((studentCount / centerData.capacity) * 100);
  const isActive = centerStatus === 'Active';

  const toggleStatus = () => {
    const next: Status = centerStatus === 'Active' ? 'Pending' : 'Active';
    setCenterStatus(next);
    (center as any).status = next;
  };

  const centerTests = CENTER_TESTS.filter(t => t.centerId === id);

  const startFeeEdit = (gradeId: string) => {
    setFeeInput(String(getGradeFee(gradeId, id)));
    setEditingFeeGradeId(gradeId);
  };

  const saveFee = (gradeId: string) => {
    const val = parseInt(feeInput);
    if (!isNaN(val) && val > 0) setGradeFee(gradeId, val);
    setEditingFeeGradeId(null);
    forceUpdate(n => n + 1);
  };

  const deleteTest = (testId: string) => {
    removeCenterTest(testId);
    forceUpdate(n => n + 1);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{centerData.name}</Text>
        <TouchableOpacity style={styles.editBtn} onPress={() => setShowEdit(true)}>
          <Pencil size={16} color={PRIMARY} />
        </TouchableOpacity>
        {/* Tappable status badge — toggles Active ↔ Pending */}
        <TouchableOpacity
          style={[styles.statusBadge, { backgroundColor: isActive ? GREEN_LIGHT : '#FFFBEB' }]}
          onPress={toggleStatus}
          activeOpacity={0.75}
        >
          {isActive
            ? <CheckCircle2 size={13} color={GREEN} />
            : <Clock size={13} color={AMBER} />
          }
          <Text style={[styles.statusText, { color: isActive ? GREEN : AMBER }]}>{centerStatus}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Hero Stats */}
        <View style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={styles.heroStat}>
              <Users size={20} color={PRIMARY} />
              <Text style={styles.heroNum}>{studentCount}</Text>
              <Text style={styles.heroLbl}>Students</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <GraduationCap size={20} color={GREEN} />
              <Text style={styles.heroNum}>{grades.length}</Text>
              <Text style={styles.heroLbl}>Grades</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Building2 size={20} color={AMBER} />
              <Text style={styles.heroNum}>{centerData.capacity}</Text>
              <Text style={styles.heroLbl}>Capacity</Text>
            </View>
          </View>

          {/* Capacity bar */}
          <View style={styles.capacityRow}>
            <Text style={styles.capacityLabel}>Capacity: {fillPct}% filled</Text>
            <Text style={styles.capacityCount}>{studentCount}/{centerData.capacity}</Text>
          </View>
          <View style={styles.capacityBg}>
            <View style={[styles.capacityFill, {
              width: `${Math.min(fillPct, 100)}%` as any,
              backgroundColor: fillPct > 85 ? RED : fillPct > 60 ? AMBER : GREEN,
            }]} />
          </View>
        </View>

        {/* Info row */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MapPin size={14} color={TEXT_SECONDARY} />
            <Text style={styles.infoText}>{centerData.location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Banknote size={14} color={TEXT_SECONDARY} />
            <Text style={styles.infoText}>Default fee: Rs. {centerData.feePerMonth.toLocaleString()}/month</Text>
          </View>
          <View style={styles.infoRow}>
            {isActive
              ? <CheckCircle2 size={14} color={GREEN} />
              : <Clock size={14} color={AMBER} />
            }
            <Text style={[styles.infoText, { color: isActive ? GREEN : AMBER }]}>{centerStatus}</Text>
          </View>
        </View>

        {/* Tab bar */}
        <View style={styles.tabBar}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Grades Tab ── */}
        {activeTab === 'Grades' && (
          <View>
            <Text style={styles.sectionTitle}>Grades & Fees</Text>
            {grades.map((grade, idx) => {
              const count = getStudentsByGradeId(grade.id).length;
              const color = GRADE_COLORS[idx % GRADE_COLORS.length];
              const fee = getGradeFee(grade.id, id);
              const isEditingFee = editingFeeGradeId === grade.id;

              return (
                <View key={grade.id} style={styles.gradeCard}>
                  <TouchableOpacity
                    style={styles.gradeMain}
                    onPress={() => router.push(`/center/${id}/grade/${grade.id}` as any)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.gradeIcon, { backgroundColor: color + '20' }]}>
                      <GraduationCap size={20} color={color} />
                    </View>
                    <View style={styles.gradeInfo}>
                      <Text style={styles.gradeName}>{grade.name}</Text>
                      <Text style={styles.gradeCount}>{count} student{count !== 1 ? 's' : ''}</Text>
                    </View>
                    <View style={[styles.gradeBadge, { backgroundColor: color + '15' }]}>
                      <Text style={[styles.gradeBadgeText, { color }]}>Lv {grade.level}</Text>
                    </View>
                  </TouchableOpacity>

                  {/* Fee row */}
                  <View style={styles.feeRow}>
                    <Banknote size={13} color={TEXT_SECONDARY} />
                    {isEditingFee ? (
                      <View style={styles.feeEditRow}>
                        <TextInput
                          style={styles.feeInput}
                          value={feeInput}
                          onChangeText={setFeeInput}
                          keyboardType="number-pad"
                          autoFocus
                          placeholder="Fee amount"
                          placeholderTextColor={TEXT_SECONDARY}
                        />
                        <TouchableOpacity style={styles.feeSaveBtn} onPress={() => saveFee(grade.id)}>
                          <Save size={14} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.feeCancelBtn} onPress={() => setEditingFeeGradeId(null)}>
                          <X size={14} color={TEXT_SECONDARY} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.feeDisplayRow}>
                        <Text style={styles.feeText}>Rs. {fee.toLocaleString()}/month</Text>
                        <TouchableOpacity style={styles.feeEditIcon} onPress={() => startFeeEdit(grade.id)}>
                          <Pencil size={13} color={PRIMARY} />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Tests Tab ── */}
        {activeTab === 'Tests' && (
          <View>
            <View style={styles.testHeader}>
              <Text style={styles.sectionTitle}>Center Tests</Text>
              <TouchableOpacity style={styles.addTestBtn} onPress={() => setShowAddTest(true)}>
                <Plus size={14} color={PRIMARY} />
                <Text style={styles.addTestText}>Add Test</Text>
              </TouchableOpacity>
            </View>

            {centerTests.length === 0 ? (
              <View style={styles.emptyTests}>
                <BookOpen size={32} color={TEXT_SECONDARY} />
                <Text style={styles.emptyText}>No tests yet. Tap "Add Test" to create one.</Text>
              </View>
            ) : (
              centerTests.map(ct => {
                const gradeName = ct.gradeId
                  ? grades.find(g => g.id === ct.gradeId)?.name ?? ct.gradeId
                  : 'All Grades';
                return (
                  <View key={ct.id} style={styles.testCard}>
                    <View style={styles.testIconBox}>
                      <BookOpen size={18} color={PRIMARY} />
                    </View>
                    <View style={styles.testInfo}>
                      <Text style={styles.testTitle}>{ct.title}</Text>
                      <Text style={styles.testMeta}>{gradeName} · {ct.totalMarks} marks · {ct.date}</Text>
                    </View>
                    <TouchableOpacity style={styles.deleteTestBtn} onPress={() => deleteTest(ct.id)}>
                      <Trash2 size={16} color={RED} />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        )}

      </ScrollView>

      <UpdateCenterModal
        visible={showEdit}
        center={centerData}
        onClose={() => setShowEdit(false)}
        onSave={(updated) => {
          setCenterData(updated);
          setCenterStatus(updated.status as Status);
        }}
      />

      <AddTestModal
        visible={showAddTest}
        centerId={id}
        grades={grades}
        onClose={() => setShowAddTest(false)}
        onAdd={() => forceUpdate(n => n + 1)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  centerView: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, color: TEXT_SECONDARY },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: CARD_BG, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  editBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, gap: 4 },
  statusText: { fontSize: 12, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },

  heroCard: { backgroundColor: CARD_BG, borderRadius: 20, padding: 20, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  heroStat: { alignItems: 'center', gap: 6 },
  heroNum: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY },
  heroLbl: { fontSize: 11, color: TEXT_SECONDARY, fontWeight: '600' },
  heroDivider: { width: 1, backgroundColor: BORDER, alignSelf: 'stretch' },
  capacityRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  capacityLabel: { fontSize: 12, color: TEXT_SECONDARY, fontWeight: '600' },
  capacityCount: { fontSize: 12, color: TEXT_PRIMARY, fontWeight: '700' },
  capacityBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  capacityFill: { height: '100%', borderRadius: 4 },

  infoCard: { backgroundColor: CARD_BG, borderRadius: 14, padding: 14, marginBottom: 16, gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoText: { fontSize: 13, color: TEXT_SECONDARY, fontWeight: '500' },

  tabBar: { flexDirection: 'row', backgroundColor: CARD_BG, borderRadius: 14, padding: 4, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: PRIMARY },
  tabText: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },
  tabTextActive: { color: '#fff' },

  sectionTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 12 },

  gradeCard: { backgroundColor: CARD_BG, borderRadius: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, overflow: 'hidden' },
  gradeMain: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  gradeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  gradeInfo: { flex: 1 },
  gradeName: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  gradeCount: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 2 },
  gradeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  gradeBadgeText: { fontSize: 12, fontWeight: '700' },

  feeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 10 },
  feeDisplayRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  feeText: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },
  feeEditIcon: { padding: 4 },
  feeEditRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  feeInput: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 8, paddingHorizontal: 10, height: 34, fontSize: 13, color: TEXT_PRIMARY, backgroundColor: BG },
  feeSaveBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  feeCancelBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: BG, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },

  testHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  addTestBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: PRIMARY_LIGHT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  addTestText: { fontSize: 12, fontWeight: '700', color: PRIMARY },
  emptyTests: { padding: 32, alignItems: 'center', gap: 10 },
  emptyText: { color: TEXT_SECONDARY, fontSize: 13, textAlign: 'center' },
  testCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD_BG, borderRadius: 12, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  testIconBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  testInfo: { flex: 1 },
  testTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  testMeta: { fontSize: 11, color: TEXT_SECONDARY, marginTop: 2 },
  deleteTestBtn: { padding: 8 },
});
