import UpdateStudentModal from '@/components/UpdateStudentModal';
import {
    AVATAR_COLORS,
    CenterTest,
    MONTH_NAMES,
    Student,
    addCenterTest,
    getAttendanceStats,
    getCenterById,
    getGradeById,
    getGradeFee,
    getStudentById,
    getTestsForStudent,
} from '@/constants/data';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    BookOpen,
    Building2,
    Calendar,
    CheckCircle2,
    GraduationCap,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Plus,
    Save,
    TrendingUp,
    X,
    XCircle,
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
    View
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
const RED_LIGHT = '#FEF2F2';
const AMBER = '#F59E0B';
const AMBER_LIGHT = '#FFFBEB';
const BORDER = '#E5E7EB';

const TABS = ['Info', 'Attendance', 'Payments', 'Tests'] as const;
type Tab = typeof TABS[number];

// ─── Attendance Calendar ──────────────────────────────────────────────────────

function AttendanceCalendar({
  student,
  onUpdate,
}: {
  student: Student;
  onUpdate: (updated: Student) => void;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const key = `${year}-${String(month).padStart(2, '0')}`;
  const recordMap: Record<number, boolean | undefined> = {};
  student.attendance
    .filter(a => a.date.startsWith(key))
    .forEach(r => {
      const day = parseInt(r.date.split('-')[2], 10);
      recordMap[day] = r.present;
    });

  const stats = getAttendanceStats(student, year, month);
  const pct = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const handleDayPress = (day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const current = recordMap[day];
    let newAttendance = student.attendance.filter(a => a.date !== dateStr);
    if (current === undefined) {
      newAttendance = [...newAttendance, { date: dateStr, present: true }];
    } else if (current === true) {
      newAttendance = [...newAttendance, { date: dateStr, present: false }];
    }
    onUpdate({ ...student, attendance: newAttendance });
  };

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <View>
      <View style={attStyles.statsRow}>
        <View style={[attStyles.statBox, { backgroundColor: GREEN_LIGHT }]}>
          <Text style={[attStyles.statNum, { color: GREEN }]}>{stats.present}</Text>
          <Text style={[attStyles.statLbl, { color: GREEN }]}>Present</Text>
        </View>
        <View style={[attStyles.statBox, { backgroundColor: RED_LIGHT }]}>
          <Text style={[attStyles.statNum, { color: RED }]}>{stats.absent}</Text>
          <Text style={[attStyles.statLbl, { color: RED }]}>Absent</Text>
        </View>
        <View style={[attStyles.statBox, { backgroundColor: PRIMARY_LIGHT }]}>
          <Text style={[attStyles.statNum, { color: PRIMARY }]}>{pct}%</Text>
          <Text style={[attStyles.statLbl, { color: PRIMARY }]}>Rate</Text>
        </View>
      </View>

      <View style={attStyles.monthNav}>
        <TouchableOpacity onPress={prevMonth} style={attStyles.navBtn}>
          <Text style={attStyles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={attStyles.monthLabel}>{MONTH_NAMES[month - 1]} {year}</Text>
        <TouchableOpacity onPress={nextMonth} style={attStyles.navBtn}>
          <Text style={attStyles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={attStyles.dayHeaders}>
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <Text key={i} style={attStyles.dayHeader}>{d}</Text>
        ))}
      </View>

      <View style={attStyles.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`e${i}`} style={attStyles.cell} />;
          const dow = (firstDay + day - 1) % 7;
          const isWeekend = dow === 0 || dow === 6;
          const present = recordMap[day];
          const hasRecord = day in recordMap;

          if (isWeekend) {
            return (
              <View key={day} style={[attStyles.cell, attStyles.weekendCell]}>
                <Text style={[attStyles.dayNum, { color: '#D1D5DB' }]}>{day}</Text>
              </View>
            );
          }

          return (
            <TouchableOpacity
              key={day}
              activeOpacity={0.7}
              style={[
                attStyles.cell,
                hasRecord && { backgroundColor: present ? GREEN_LIGHT : RED_LIGHT },
              ]}
              onPress={() => handleDayPress(day)}
            >
              <Text style={[
                attStyles.dayNum,
                hasRecord && { color: present ? GREEN : RED, fontWeight: '700' },
              ]}>
                {day}
              </Text>
              {hasRecord && (
                <View style={[attStyles.dot, { backgroundColor: present ? GREEN : RED }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={attStyles.tip}>Tap a day: no mark → present → absent → clear</Text>

      <View style={attStyles.legend}>
        <View style={attStyles.legendItem}>
          <View style={[attStyles.legendDot, { backgroundColor: GREEN }]} />
          <Text style={attStyles.legendText}>Present</Text>
        </View>
        <View style={attStyles.legendItem}>
          <View style={[attStyles.legendDot, { backgroundColor: RED }]} />
          <Text style={attStyles.legendText}>Absent</Text>
        </View>
        <View style={attStyles.legendItem}>
          <View style={[attStyles.legendDot, { backgroundColor: '#E5E7EB' }]} />
          <Text style={attStyles.legendText}>Weekend</Text>
        </View>
      </View>
    </View>
  );
}

const attStyles = StyleSheet.create({
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLbl: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  navBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center' },
  navArrow: { fontSize: 22, color: PRIMARY, fontWeight: '700', lineHeight: 26 },
  monthLabel: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  dayHeaders: { flexDirection: 'row', marginBottom: 6 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: TEXT_SECONDARY },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%` as any, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginBottom: 4 },
  weekendCell: { backgroundColor: '#F9FAFB' },
  dayNum: { fontSize: 12, color: TEXT_PRIMARY },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
  tip: { fontSize: 11, color: TEXT_SECONDARY, textAlign: 'center', marginTop: 8, marginBottom: 4, fontStyle: 'italic' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, color: TEXT_SECONDARY },
});

// ─── Payments Tab ─────────────────────────────────────────────────────────────

function PaymentsTab({
  student,
  onUpdate,
}: {
  student: Student;
  onUpdate: (updated: Student) => void;
}) {
  const fee = getGradeFee(student.gradeId, student.centerId);
  const sorted = [...student.payment].sort((a, b) => b.date.localeCompare(a.date));
  const paid = sorted.filter(p => p.status).length;
  const total = sorted.length;

  const togglePayment = (dateStr: string) => {
    const newPayment = student.payment.map(p =>
      p.date === dateStr ? { ...p, status: !p.status } : p
    );
    onUpdate({ ...student, payment: newPayment });
  };

  const addCurrentMonth = () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    if (student.payment.some(p => p.date === dateStr)) return;
    onUpdate({ ...student, payment: [...student.payment, { date: dateStr, status: false }] });
  };

  return (
    <View>
      {/* Fee info */}
      <View style={payStyles.feeCard}>
        <View>
          <Text style={payStyles.feeLabel}>Monthly Fee</Text>
          <Text style={payStyles.feeAmount}>Rs. {fee.toLocaleString()}</Text>
        </View>
        <TouchableOpacity style={payStyles.addMonthBtn} onPress={addCurrentMonth}>
          <Plus size={14} color={PRIMARY} />
          <Text style={payStyles.addMonthText}>Add This Month</Text>
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={payStyles.summaryRow}>
        <View style={[payStyles.summaryBox, { backgroundColor: GREEN_LIGHT }]}>
          <Text style={[payStyles.summaryNum, { color: GREEN }]}>{paid}</Text>
          <Text style={[payStyles.summaryLbl, { color: GREEN }]}>Paid</Text>
        </View>
        <View style={[payStyles.summaryBox, { backgroundColor: RED_LIGHT }]}>
          <Text style={[payStyles.summaryNum, { color: RED }]}>{total - paid}</Text>
          <Text style={[payStyles.summaryLbl, { color: RED }]}>Unpaid</Text>
        </View>
        <View style={[payStyles.summaryBox, { backgroundColor: PRIMARY_LIGHT }]}>
          <Text style={[payStyles.summaryNum, { color: PRIMARY }]}>{total > 0 ? Math.round((paid / total) * 100) : 0}%</Text>
          <Text style={[payStyles.summaryLbl, { color: PRIMARY }]}>Rate</Text>
        </View>
      </View>

      {sorted.length === 0 ? (
        <View style={payStyles.empty}>
          <Text style={payStyles.emptyText}>No payment records yet. Tap "Add This Month" to start.</Text>
        </View>
      ) : (
        sorted.map((p, i) => {
          const d = new Date(p.date);
          const label = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
          return (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              style={payStyles.row}
              onPress={() => togglePayment(p.date)}
            >
              <View style={[payStyles.iconBox, { backgroundColor: p.status ? GREEN_LIGHT : RED_LIGHT }]}>
                {p.status
                  ? <CheckCircle2 size={18} color={GREEN} />
                  : <XCircle size={18} color={RED} />
                }
              </View>
              <View style={payStyles.rowInfo}>
                <Text style={payStyles.rowLabel}>{label}</Text>
                <Text style={[payStyles.rowStatus, { color: p.status ? GREEN : RED }]}>
                  {p.status ? 'Paid' : 'Unpaid'} · Rs. {fee.toLocaleString()}
                </Text>
              </View>
              <View style={[payStyles.badge, { backgroundColor: p.status ? GREEN_LIGHT : AMBER_LIGHT }]}>
                <Text style={[payStyles.badgeText, { color: p.status ? GREEN : AMBER }]}>
                  {p.status ? '✓ Cleared' : '⏳ Pending'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}
      <Text style={payStyles.tip}>Tap a row to toggle paid / unpaid</Text>
    </View>
  );
}

const payStyles = StyleSheet.create({
  feeCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: PRIMARY_LIGHT, borderRadius: 14, padding: 14, marginBottom: 14 },
  feeLabel: { fontSize: 11, color: PRIMARY, fontWeight: '600', marginBottom: 2 },
  feeAmount: { fontSize: 22, fontWeight: '900', color: PRIMARY },
  addMonthBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: CARD_BG, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: PRIMARY },
  addMonthText: { fontSize: 12, fontWeight: '700', color: PRIMARY },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryBox: { flex: 1, borderRadius: 12, padding: 12, alignItems: 'center' },
  summaryNum: { fontSize: 22, fontWeight: '800' },
  summaryLbl: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  empty: { padding: 24, alignItems: 'center' },
  emptyText: { color: TEXT_SECONDARY, fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: CARD_BG, borderRadius: 12, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  iconBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  rowStatus: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  tip: { fontSize: 11, color: TEXT_SECONDARY, textAlign: 'center', marginTop: 8, fontStyle: 'italic' },
});

// ─── Add Test Modal ───────────────────────────────────────────────────────────

function AddTestModal({
  visible,
  centerId,
  gradeId,
  onClose,
  onAdd,
}: {
  visible: boolean;
  centerId: string;
  gradeId: string;
  onClose: () => void;
  onAdd: (test: CenterTest) => void;
}) {
  const [title, setTitle] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const handleAdd = () => {
    if (!title.trim()) return;
    const newTest = addCenterTest({
      centerId,
      gradeId,
      title: title.trim(),
      totalMarks: parseInt(totalMarks) || 100,
      date,
    });
    onAdd(newTest);
    setTitle(''); setTotalMarks('100');
    setDate(new Date().toISOString().split('T')[0]);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={modalStyles.kav}>
          <View style={modalStyles.sheet}>
            <View style={modalStyles.handle} />
            <View style={modalStyles.header}>
              <Text style={modalStyles.title}>Add New Test</Text>
              <TouchableOpacity style={modalStyles.closeBtn} onPress={onClose}>
                <X size={20} color={TEXT_SECONDARY} />
              </TouchableOpacity>
            </View>
            <View style={modalStyles.body}>
              <Text style={modalStyles.label}>Test Title *</Text>
              <TextInput
                style={modalStyles.input}
                placeholder="e.g. Mid-Term Math"
                placeholderTextColor={TEXT_SECONDARY}
                value={title}
                onChangeText={setTitle}
              />
              <Text style={modalStyles.label}>Total Marks</Text>
              <TextInput
                style={modalStyles.input}
                placeholder="100"
                placeholderTextColor={TEXT_SECONDARY}
                keyboardType="number-pad"
                value={totalMarks}
                onChangeText={setTotalMarks}
              />
              <Text style={modalStyles.label}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={modalStyles.input}
                placeholder="2025-02-20"
                placeholderTextColor={TEXT_SECONDARY}
                value={date}
                onChangeText={setDate}
              />
            </View>
            <View style={modalStyles.actions}>
              <TouchableOpacity style={modalStyles.cancelBtn} onPress={onClose}>
                <Text style={modalStyles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.saveBtn, !title.trim() && { opacity: 0.5 }]}
                onPress={handleAdd}
              >
                <Text style={modalStyles.saveText}>Add Test</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  kav: { flex: 1, justifyContent: 'flex-end' },
  sheet: { backgroundColor: CARD_BG, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
  handle: { width: 40, height: 4, backgroundColor: BORDER, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 20, paddingBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY, marginBottom: 6, marginTop: 14 },
  input: { borderWidth: 1, borderColor: BORDER, borderRadius: 12, paddingHorizontal: 14, height: 46, fontSize: 14, color: TEXT_PRIMARY, backgroundColor: BG },
  actions: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16, gap: 12 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: BG, alignItems: 'center', borderWidth: 1, borderColor: BORDER },
  cancelText: { fontSize: 15, fontWeight: '700', color: TEXT_SECONDARY },
  saveBtn: { flex: 2, paddingVertical: 14, borderRadius: 14, backgroundColor: PRIMARY, alignItems: 'center' },
  saveText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

// ─── Tests Tab ────────────────────────────────────────────────────────────────

function TestsTab({
  student,
  onUpdate,
}: {
  student: Student;
  onUpdate: (updated: Student) => void;
}) {
  const [showAddTest, setShowAddTest] = useState(false);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editMarks, setEditMarks] = useState('');
  const [editGrade, setEditGrade] = useState('');

  // All center tests applicable to this student
  const centerTests = getTestsForStudent(student);

  // Build a map: testId → student's TestRecord
  const studentTestMap: Record<string, typeof student.tests[0]> = {};
  student.tests.forEach(t => { studentTestMap[t.testId] = t; });

  const startEdit = (testId: string) => {
    const existing = studentTestMap[testId];
    setEditMarks(existing?.marks ?? '');
    setEditGrade(existing?.grade ?? '');
    setEditingTestId(testId);
  };

  const saveEdit = (ct: CenterTest) => {
    if (!editMarks.trim()) return;
    const newTests = student.tests.filter(t => t.testId !== ct.id);
    newTests.push({ testId: ct.id, title: ct.title, marks: editMarks.trim(), grade: editGrade.trim() || '—' });
    onUpdate({ ...student, tests: newTests });
    setEditingTestId(null);
  };

  const clearResult = (testId: string) => {
    onUpdate({ ...student, tests: student.tests.filter(t => t.testId !== testId) });
  };

  const handleTestAdded = (newCt: CenterTest) => {
    // Refresh — the CENTER_TESTS array is already mutated by addCenterTest
    // Force re-render by touching student state
    onUpdate({ ...student });
  };

  const gradeColor = (g: string) => {
    if (g.startsWith('A')) return GREEN;
    if (g.startsWith('B')) return PRIMARY;
    if (g.startsWith('C')) return AMBER;
    return RED;
  };

  return (
    <View>
      {/* Add test button */}
      <TouchableOpacity style={testStyles.addBtn} onPress={() => setShowAddTest(true)}>
        <Plus size={16} color={PRIMARY} />
        <Text style={testStyles.addBtnText}>Add Test to This Grade</Text>
      </TouchableOpacity>

      {centerTests.length === 0 ? (
        <View style={testStyles.empty}>
          <BookOpen size={32} color={TEXT_SECONDARY} />
          <Text style={testStyles.emptyText}>No tests yet. Tap "Add Test" to create one.</Text>
        </View>
      ) : (
        centerTests.map(ct => {
          const result = studentTestMap[ct.id];
          const isEditing = editingTestId === ct.id;

          return (
            <View key={ct.id} style={testStyles.row}>
              <View style={testStyles.iconBox}>
                <BookOpen size={18} color={PRIMARY} />
              </View>
              <View style={testStyles.info}>
                <Text style={testStyles.title}>{ct.title}</Text>
                <Text style={testStyles.meta}>Total: {ct.totalMarks} · {ct.date}</Text>

                {isEditing ? (
                  <View style={testStyles.editRow}>
                    <TextInput
                      style={testStyles.marksInput}
                      placeholder={`Marks / ${ct.totalMarks}`}
                      placeholderTextColor={TEXT_SECONDARY}
                      value={editMarks}
                      onChangeText={setEditMarks}
                      keyboardType="default"
                      autoFocus
                    />
                    <TextInput
                      style={testStyles.gradeInput}
                      placeholder="Grade"
                      placeholderTextColor={TEXT_SECONDARY}
                      value={editGrade}
                      onChangeText={setEditGrade}
                    />
                    <TouchableOpacity style={testStyles.saveEditBtn} onPress={() => saveEdit(ct)}>
                      <Save size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity style={testStyles.cancelEditBtn} onPress={() => setEditingTestId(null)}>
                      <X size={16} color={TEXT_SECONDARY} />
                    </TouchableOpacity>
                  </View>
                ) : result ? (
                  <View style={testStyles.resultRow}>
                    <Text style={testStyles.marks}>{result.marks}</Text>
                    <TouchableOpacity onPress={() => startEdit(ct.id)} style={testStyles.editIcon}>
                      <Pencil size={13} color={PRIMARY} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => clearResult(ct.id)} style={testStyles.clearIcon}>
                      <X size={13} color={RED} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity style={testStyles.enterMarksBtn} onPress={() => startEdit(ct.id)}>
                    <Text style={testStyles.enterMarksText}>+ Enter marks</Text>
                  </TouchableOpacity>
                )}
              </View>

              {result && !isEditing && (
                <View style={[testStyles.gradeBadge, { backgroundColor: gradeColor(result.grade) + '20' }]}>
                  <Text style={[testStyles.gradeText, { color: gradeColor(result.grade) }]}>{result.grade}</Text>
                </View>
              )}
            </View>
          );
        })
      )}

      <AddTestModal
        visible={showAddTest}
        centerId={student.centerId}
        gradeId={student.gradeId}
        onClose={() => setShowAddTest(false)}
        onAdd={handleTestAdded}
      />
    </View>
  );
}

const testStyles = StyleSheet.create({
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: PRIMARY_LIGHT, borderRadius: 12, padding: 12, marginBottom: 14, justifyContent: 'center' },
  addBtnText: { fontSize: 13, fontWeight: '700', color: PRIMARY },
  empty: { padding: 32, alignItems: 'center', gap: 10 },
  emptyText: { color: TEXT_SECONDARY, fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: CARD_BG, borderRadius: 12, padding: 14, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  iconBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 },
  info: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  meta: { fontSize: 11, color: TEXT_SECONDARY, marginTop: 2, marginBottom: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  marks: { fontSize: 13, fontWeight: '700', color: TEXT_PRIMARY },
  editIcon: { padding: 4 },
  clearIcon: { padding: 4 },
  enterMarksBtn: { paddingVertical: 4 },
  enterMarksText: { fontSize: 12, color: PRIMARY, fontWeight: '600' },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  marksInput: { flex: 2, borderWidth: 1, borderColor: BORDER, borderRadius: 8, paddingHorizontal: 8, height: 34, fontSize: 13, color: TEXT_PRIMARY, backgroundColor: BG },
  gradeInput: { flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 8, paddingHorizontal: 8, height: 34, fontSize: 13, color: TEXT_PRIMARY, backgroundColor: BG },
  saveEditBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' },
  cancelEditBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: BG, borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  gradeBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start', marginTop: 2 },
  gradeText: { fontSize: 14, fontWeight: '800' },
});

// ─── Info Tab ─────────────────────────────────────────────────────────────────

function InfoTab({ student }: { student: Student }) {
  const center = getCenterById(student.centerId);
  const grade = getGradeById(student.gradeId);
  const fee = getGradeFee(student.gradeId, student.centerId);
  const infoItems = [
    { icon: Mail,          label: 'Email',             value: student.email              ?? '—' },
    { icon: Phone,         label: 'Phone',             value: student.phone              ?? '—' },
    { icon: Phone,         label: 'WhatsApp',          value: student.whatsappNumber     ?? '—' },
    { icon: Phone,         label: 'Parent Contact',    value: student.parentContactNumber ?? '—' },
    { icon: MapPin,        label: 'Address',           value: student.address            ?? '—' },
    { icon: Calendar,      label: 'Date of Birth',     value: student.dob                ?? '—' },
    { icon: Calendar,      label: 'Enrolled',          value: student.enrolled },
    { icon: Building2,     label: 'Center',            value: center?.name               ?? '—' },
    { icon: GraduationCap, label: 'Grade',             value: grade?.name                ?? '—' },
    { icon: GraduationCap, label: 'Monthly Fee',       value: `Rs. ${fee.toLocaleString()}` },
  ];
  return (
    <View style={infoStyles.card}>
      {infoItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <View key={item.label} style={[infoStyles.row, index < infoItems.length - 1 && infoStyles.border]}>
            <View style={infoStyles.iconBox}><Icon size={16} color={PRIMARY} /></View>
            <View style={infoStyles.content}>
              <Text style={infoStyles.label}>{item.label}</Text>
              <Text style={infoStyles.value}>{item.value}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const infoStyles = StyleSheet.create({
  card: { backgroundColor: CARD_BG, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  iconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  content: { flex: 1 },
  label: { fontSize: 11, color: TEXT_SECONDARY, marginBottom: 2 },
  value: { fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function StudentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('Info');
  const [studentData, setStudentData] = useState<Student | null>(getStudentById(id) ?? null);

  if (!studentData) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.notFound}>Student not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const initials = studentData.name.split(' ').map(n => n[0]).join('');
  const avatarColor = AVATAR_COLORS[parseInt(studentData.id.replace('s', ''), 10) % AVATAR_COLORS.length];
  const isActive = studentData.status === 'Active';

  const now = new Date();
  const attStats = getAttendanceStats(studentData, now.getFullYear(), now.getMonth() + 1);
  const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const thisMonthPayment = studentData.payment.find(p => p.date.startsWith(thisMonthKey));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Student Profile</Text>
        <TouchableOpacity style={styles.editBtn} onPress={() => setShowEdit(true)}>
          <Pencil size={18} color={PRIMARY} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.heroCard}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{studentData.name}</Text>
          {studentData.studentNo && (
            <Text style={styles.studentNo}>{studentData.studentNo}</Text>
          )}
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: PRIMARY_LIGHT }]}>
              <Text style={[styles.badgeText, { color: PRIMARY }]}>{studentData.grade}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: isActive ? GREEN_LIGHT : RED_LIGHT }]}>
              <Text style={[styles.badgeText, { color: isActive ? GREEN : RED }]}>{studentData.status}</Text>
            </View>
            {thisMonthPayment && (
              <View style={[styles.badge, { backgroundColor: thisMonthPayment.status ? GREEN_LIGHT : AMBER_LIGHT }]}>
                <Text style={[styles.badgeText, { color: thisMonthPayment.status ? GREEN : AMBER }]}>
                  {thisMonthPayment.status ? '✓ Fee Paid' : '⏳ Fee Due'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.quickStats}>
            <View style={styles.quickStat}>
              <TrendingUp size={14} color={GREEN} />
              <Text style={styles.quickStatText}>{attStats.present}/{attStats.total} days</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStat}>
              <CheckCircle2 size={14} color={PRIMARY} />
              <Text style={styles.quickStatText}>
                {studentData.payment.filter(p => p.status).length}/{studentData.payment.length} paid
              </Text>
            </View>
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

        {/* Tab content */}
        {activeTab === 'Info'       && <InfoTab       student={studentData} />}
        {activeTab === 'Attendance' && <AttendanceCalendar student={studentData} onUpdate={setStudentData} />}
        {activeTab === 'Payments'   && <PaymentsTab   student={studentData} onUpdate={setStudentData} />}
        {activeTab === 'Tests'      && <TestsTab      student={studentData} onUpdate={setStudentData} />}
      </ScrollView>

      <UpdateStudentModal
        visible={showEdit}
        student={studentData}
        onClose={() => setShowEdit(false)}
        onSave={(updated) => setStudentData(updated)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, color: TEXT_SECONDARY },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: CARD_BG, alignItems: 'center', justifyContent: 'center', marginRight: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center' },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  heroCard: { backgroundColor: CARD_BG, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  avatar: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#fff' },
  name: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY, marginBottom: 4 },
  studentNo: { fontSize: 12, color: TEXT_SECONDARY, marginBottom: 8 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  quickStats: { flexDirection: 'row', alignItems: 'center', backgroundColor: BG, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  quickStat: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  quickStatText: { fontSize: 13, fontWeight: '600', color: TEXT_PRIMARY },
  quickStatDivider: { width: 1, height: 20, backgroundColor: '#E5E7EB', marginHorizontal: 10 },
  tabBar: { flexDirection: 'row', backgroundColor: CARD_BG, borderRadius: 14, padding: 4, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: PRIMARY },
  tabText: { fontSize: 12, fontWeight: '600', color: TEXT_SECONDARY },
  tabTextActive: { color: '#fff' },
});
