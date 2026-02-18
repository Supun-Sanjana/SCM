import AddCenterModal from '@/components/AddCenterModal';
import { Center, CENTERS, getStudentCount } from '@/constants/data';
import { useRouter } from 'expo-router';
import {
    Building2,
    CheckCircle2,
    ChevronRight,
    Clock,
    MapPin,
    Plus,
    Search,
    Users,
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
const AMBER = '#F59E0B';

let nextCenterId = CENTERS.length + 1;

export default function CentersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [centers, setCenters] = useState<Center[]>(CENTERS);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = centers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.location.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddCenter = (data: Omit<Center, 'id'>) => {
    const newCenter: Center = { ...data, id: `c${nextCenterId++}` };
    CENTERS.push(newCenter);
    setCenters([...CENTERS]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Centers</Text>
          <Text style={styles.subtitle}>{centers.length} locations</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Plus size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Search size={18} color={TEXT_SECONDARY} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search centers..."
          placeholderTextColor={TEXT_SECONDARY}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((center) => {
          const studentCount = getStudentCount(center.id);
          const fillPct = Math.round((studentCount / center.capacity) * 100);
          const isActive = center.status === 'Active';
          return (
            <TouchableOpacity
              key={center.id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => router.push(`/center/${center.id}` as any)}
            >
              <View style={styles.cardTop}>
                <View style={[styles.iconBox, { backgroundColor: PRIMARY_LIGHT }]}>
                  <Building2 size={22} color={PRIMARY} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.centerName}>{center.name}</Text>
                  <View style={styles.locationRow}>
                    <MapPin size={12} color={TEXT_SECONDARY} />
                    <Text style={styles.locationText}>{center.location}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: isActive ? '#ECFDF5' : '#FFFBEB' }]}>
                  {isActive
                    ? <CheckCircle2 size={12} color={GREEN} />
                    : <Clock size={12} color={AMBER} />
                  }
                  <Text style={[styles.statusText, { color: isActive ? GREEN : AMBER }]}>
                    {center.status}
                  </Text>
                </View>
              </View>

              <View style={styles.cardBottom}>
                <View style={styles.studentsRow}>
                  <Users size={14} color={TEXT_SECONDARY} />
                  <Text style={styles.studentsText}>{studentCount} students</Text>
                </View>
                <View style={styles.capacityRow}>
                  <Text style={styles.capacityText}>{fillPct}% capacity</Text>
                  <ChevronRight size={16} color={TEXT_SECONDARY} />
                </View>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${fillPct}%` as any,
                      backgroundColor: fillPct > 85 ? '#EF4444' : fillPct > 60 ? AMBER : PRIMARY,
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <AddCenterModal
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onSave={handleAddCenter}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD_BG,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 46, fontSize: 14, color: TEXT_PRIMARY },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardInfo: { flex: 1 },
  centerName: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  locationText: { fontSize: 12, color: TEXT_SECONDARY, marginLeft: 3 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700', marginLeft: 4 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  studentsRow: { flexDirection: 'row', alignItems: 'center' },
  studentsText: { fontSize: 13, color: TEXT_SECONDARY, marginLeft: 5 },
  capacityRow: { flexDirection: 'row', alignItems: 'center' },
  capacityText: { fontSize: 12, color: TEXT_SECONDARY, marginRight: 4 },
  progressBg: { height: 5, backgroundColor: '#F3F4F6', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
});
