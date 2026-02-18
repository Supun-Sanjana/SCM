import {
    AVATAR_COLORS,
    getCenterById,
    getGradeById,
    getStudentsByGradeId,
} from '@/constants/data';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    Calendar,
    ChevronRight,
    GraduationCap,
    MapPin,
} from 'lucide-react-native';
import React from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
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

export default function GradeDetailScreen() {
  const { id, gradeId } = useLocalSearchParams<{ id: string; gradeId: string }>();
  const router = useRouter();

  const center = getCenterById(id);
  const grade = getGradeById(gradeId);
  const students = getStudentsByGradeId(gradeId);

  if (!center || !grade) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.centerView}>
          <Text style={styles.notFound}>Grade not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color={TEXT_PRIMARY} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{grade.name}</Text>
          <Text style={styles.headerSub}>{center.name}</Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Grade Hero */}
        <View style={styles.heroCard}>
          <View style={[styles.gradeIconBox, { backgroundColor: PRIMARY_LIGHT }]}>
            <GraduationCap size={32} color={PRIMARY} />
          </View>
          <Text style={styles.gradeName}>{grade.name}</Text>
          <Text style={styles.centerName}>{center.name}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{students.length} student{students.length !== 1 ? 's' : ''} enrolled</Text>
          </View>
        </View>

        {/* Students List */}
        <Text style={styles.sectionTitle}>Students</Text>
        {students.length === 0 ? (
          <View style={styles.emptyCard}>
            <GraduationCap size={32} color={TEXT_SECONDARY} />
            <Text style={styles.emptyText}>No students in this grade yet.</Text>
          </View>
        ) : (
          students.map((student, index) => {
            const initials = student.name.split(' ').map(n => n[0]).join('');
            const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];
            const isActive = student.status === 'Active';
            return (
              <TouchableOpacity
                key={student.id}
                style={styles.studentCard}
                activeOpacity={0.8}
                onPress={() => router.push(`/student/${student.id}` as any)}
              >
                <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.studentInfo}>
                  <View style={styles.studentTopRow}>
                    <Text style={styles.studentName}>{student.name}</Text>
                    <View style={[styles.gradeBadge, { backgroundColor: PRIMARY_LIGHT }]}>
                      <Text style={styles.gradeText}>{student.grade}</Text>
                    </View>
                  </View>
                  <View style={styles.infoRow}>
                    <MapPin size={12} color={TEXT_SECONDARY} />
                    <Text style={styles.infoText}>{center.name}</Text>
                  </View>
                  <View style={styles.bottomRow}>
                    <View style={styles.infoRow}>
                      <Calendar size={12} color={TEXT_SECONDARY} />
                      <Text style={styles.infoText}>{student.enrolled}</Text>
                    </View>
                    <View style={[styles.statusDot, { backgroundColor: isActive ? GREEN : '#9CA3AF' }]} />
                  </View>
                </View>
                <ChevronRight size={16} color={TEXT_SECONDARY} />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  centerView: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, color: TEXT_SECONDARY },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: CARD_BG, alignItems: 'center', justifyContent: 'center', marginRight: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY },
  headerSub: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 1 },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  heroCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  gradeIconBox: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  gradeName: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY, marginBottom: 4 },
  centerName: { fontSize: 14, color: TEXT_SECONDARY, marginBottom: 12 },
  countBadge: { backgroundColor: PRIMARY_LIGHT, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  countText: { fontSize: 13, fontWeight: '700', color: PRIMARY },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: TEXT_PRIMARY, marginBottom: 12 },
  emptyCard: { backgroundColor: CARD_BG, borderRadius: 16, padding: 32, alignItems: 'center', gap: 10 },
  emptyText: { color: TEXT_SECONDARY, fontSize: 14 },
  studentCard: {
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
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  studentInfo: { flex: 1 },
  studentTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  studentName: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
  gradeBadge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  gradeText: { fontSize: 11, fontWeight: '700', color: PRIMARY },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3, gap: 4 },
  infoText: { fontSize: 12, color: TEXT_SECONDARY },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
});
