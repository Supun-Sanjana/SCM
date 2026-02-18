import AddStudentModal from '@/components/AddStudentModal';
import UpdateStudentModal from '@/components/UpdateStudentModal';
import { AVATAR_COLORS, STUDENTS, Student } from '@/constants/data';
import { useRouter } from 'expo-router';
import {
    Calendar,
    ChevronRight,
    Filter,
    MapPin,
    Pencil,
    Plus,
    Search
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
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

const FILTERS = ['All', 'Active', 'Inactive'];

export default function StudentsScreen() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>(STUDENTS);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  const filtered = students.filter(s => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.centerId.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === 'All' || s.status === activeFilter;
    return matchSearch && matchFilter;
  });

  const handleAdd = (data: Omit<Student, 'id'>) => {
    const newStudent: Student = { ...data, id: `s${Date.now()}` };
    setStudents(prev => [newStudent, ...prev]);
  };

  const handleUpdate = (updated: Student) => {
    setStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Students</Text>
          <Text style={styles.subtitle}>{students.length} enrolled</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Plus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search + Filter */}
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Search size={18} color={TEXT_SECONDARY} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            placeholderTextColor={TEXT_SECONDARY}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.filterBtn}>
          <Filter size={18} color={PRIMARY} />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterTabText, activeFilter === f && styles.filterTabTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((student, index) => {
          const initials = student.name.split(' ').map(n => n[0]).join('');
          const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
          const isActive = student.status === 'Active';
          return (
            <TouchableOpacity
              key={student.id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => router.push(`/student/${student.id}` as any)}
            >
              <View style={styles.cardLeft}>
                <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
              </View>
              <View style={styles.cardContent}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.studentName}>{student.name}</Text>
                  <View style={[styles.gradeBadge, { backgroundColor: PRIMARY_LIGHT }]}>
                    <Text style={styles.gradeText}>{student.grade}</Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <MapPin size={12} color={TEXT_SECONDARY} />
                  <Text style={styles.infoText}>{student.centerId}</Text>
                </View>
                <View style={styles.cardBottomRow}>
                  <View style={styles.infoRow}>
                    <Calendar size={12} color={TEXT_SECONDARY} />
                    <Text style={styles.infoText}>{student.enrolled}</Text>
                  </View>
                  <View style={[styles.statusDot, { backgroundColor: isActive ? GREEN : '#9CA3AF' }]} />
                </View>
              </View>
              <TouchableOpacity
                style={styles.editIconBtn}
                onPress={(e) => { e.stopPropagation(); setEditStudent(student); }}
              >
                <Pencil size={15} color={PRIMARY} />
              </TouchableOpacity>
              <ChevronRight size={16} color={TEXT_SECONDARY} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <AddStudentModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={handleAdd}
      />
      <UpdateStudentModal
        visible={editStudent !== null}
        student={editStudent}
        onClose={() => setEditStudent(null)}
        onSave={handleUpdate}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY },
  subtitle: { fontSize: 13, color: TEXT_SECONDARY, marginTop: 2 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_BG,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 46, fontSize: 14, color: TEXT_PRIMARY },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabs: { flexDirection: 'row', paddingHorizontal: 20, marginBottom: 16 },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: CARD_BG,
  },
  filterTabActive: { backgroundColor: PRIMARY },
  filterTabText: { fontSize: 13, fontWeight: '600', color: TEXT_SECONDARY },
  filterTabTextActive: { color: '#fff' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLeft: { marginRight: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  cardContent: { flex: 1 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  studentName: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  gradeBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  gradeText: { fontSize: 11, fontWeight: '700', color: PRIMARY },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  infoText: { fontSize: 12, color: TEXT_SECONDARY, marginLeft: 4 },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  editIconBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: PRIMARY_LIGHT, alignItems: 'center', justifyContent: 'center', marginRight: 6 },
});
