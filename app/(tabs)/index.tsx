import {
    CENTERS,
    STUDENTS,
    getMonthlyEarnings,
    getMonthlyExpected,
    getYearlyBreakdown,
} from '@/constants/data';
import { useRouter } from 'expo-router';
import {
    Banknote,
    Building2,
    CheckCircle2,
    TrendingUp,
    Users,
    XCircle,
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
const GREEN_LIGHT = '#ECFDF5';
const RED = '#EF4444';
const AMBER = '#F59E0B';

const NOW = new Date();
const THIS_YEAR = NOW.getFullYear();
const THIS_MONTH = NOW.getMonth() + 1;
const MONTH_NAMES_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatRupee(amount: number): string {
  if (amount >= 100000) return `Rs. ${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `Rs. ${(amount / 1000).toFixed(1)}K`;
  return `Rs. ${amount}`;
}

export default function HomeScreen() {
  const router = useRouter();

  const monthEarned   = getMonthlyEarnings(THIS_YEAR, THIS_MONTH);
  const monthExpected = getMonthlyExpected(THIS_YEAR, THIS_MONTH);
  const yearlyData    = getYearlyBreakdown(THIS_YEAR);
  const yearEarned    = yearlyData.reduce((s, m) => s + m.earned, 0);

  // Last 6 months (including current)
  const last6 = yearlyData.slice(Math.max(0, THIS_MONTH - 6), THIS_MONTH);
  const maxBar = Math.max(...last6.map(m => m.expected), 1);

  // Payment status this month
  const thisMonthKey = `${THIS_YEAR}-${String(THIS_MONTH).padStart(2, '0')}`;
  const paidCount = STUDENTS.filter(s => s.payment.some(p => p.date.startsWith(thisMonthKey) && p.status)).length;
  const unpaidCount = STUDENTS.filter(s => s.payment.some(p => p.date.startsWith(thisMonthKey) && !p.status)).length;

  const activeStudents = STUDENTS.filter(s => s.status === 'Active').length;
  const activeCenters  = CENTERS.filter(c => c.status === 'Active').length;

  const collectionPct = monthExpected > 0 ? Math.round((monthEarned / monthExpected) * 100) : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Greeting */}
        <View style={styles.greeting}>
          <View>
            <Text style={styles.greetingLabel}>Good {getTimeOfDay()}</Text>
            <Text style={styles.greetingTitle}>Teacher Dashboard</Text>
          </View>
          <View style={styles.dateChip}>
            <Text style={styles.dateText}>{MONTH_NAMES_SHORT[THIS_MONTH - 1]} {THIS_YEAR}</Text>
          </View>
        </View>

        {/* Earnings Hero Card */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsTop}>
            <View>
              <Text style={styles.earningsLabel}>This Month's Earnings</Text>
              <Text style={styles.earningsAmount}>{formatRupee(monthEarned)}</Text>
              <Text style={styles.earningsExpected}>of {formatRupee(monthExpected)} expected</Text>
            </View>
            <View style={styles.earningsIconBox}>
              <Banknote size={28} color="#fff" />
            </View>
          </View>

          {/* Progress bar */}
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${Math.min(collectionPct, 100)}%` as any }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressPct}>{collectionPct}% collected</Text>
            <Text style={styles.progressRemaining}>{formatRupee(monthExpected - monthEarned)} pending</Text>
          </View>

          {/* Payment status row */}
          <View style={styles.paymentStatusRow}>
            <View style={styles.paymentStatusItem}>
              <CheckCircle2 size={16} color={GREEN} />
              <Text style={styles.paymentStatusText}>{paidCount} paid</Text>
            </View>
            <View style={styles.paymentStatusItem}>
              <XCircle size={16} color={RED} />
              <Text style={styles.paymentStatusText}>{unpaidCount} unpaid</Text>
            </View>
            <View style={styles.paymentStatusItem}>
              <TrendingUp size={16} color={AMBER} />
              <Text style={styles.paymentStatusText}>{formatRupee(yearEarned)} this year</Text>
            </View>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statCard} onPress={() => router.push('/(tabs)/students' as any)}>
            <View style={[styles.statIcon, { backgroundColor: PRIMARY_LIGHT }]}>
              <Users size={20} color={PRIMARY} />
            </View>
            <Text style={styles.statNum}>{activeStudents}</Text>
            <Text style={styles.statLabel}>Active Students</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statCard} onPress={() => router.push('/(tabs)/centers' as any)}>
            <View style={[styles.statIcon, { backgroundColor: GREEN_LIGHT }]}>
              <Building2 size={20} color={GREEN} />
            </View>
            <Text style={styles.statNum}>{activeCenters}</Text>
            <Text style={styles.statLabel}>Active Centers</Text>
          </TouchableOpacity>
        </View>

        {/* Monthly Bar Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Monthly Earnings — {THIS_YEAR}</Text>
          <View style={styles.barChart}>
            {last6.map((m) => {
              const earnedH = maxBar > 0 ? (m.earned / maxBar) * 100 : 0;
              const expectedH = maxBar > 0 ? (m.expected / maxBar) * 100 : 0;
              const isCurrent = m.month === THIS_MONTH;
              return (
                <View key={m.month} style={styles.barGroup}>
                  <View style={styles.barWrapper}>
                    {/* Expected (background) */}
                    <View style={[styles.barExpected, { height: `${expectedH}%` as any }]} />
                    {/* Earned (foreground) */}
                    <View style={[styles.barEarned, {
                      height: `${earnedH}%` as any,
                      backgroundColor: isCurrent ? PRIMARY : '#A5B4FC',
                    }]} />
                  </View>
                  <Text style={[styles.barLabel, isCurrent && { color: PRIMARY, fontWeight: '700' }]}>
                    {m.label}
                  </Text>
                  {m.earned > 0 && (
                    <Text style={styles.barAmount}>{formatRupee(m.earned)}</Text>
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: PRIMARY }]} />
              <Text style={styles.legendText}>Earned</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#E5E7EB' }]} />
              <Text style={styles.legendText}>Expected</Text>
            </View>
          </View>
        </View>

        {/* Yearly Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Yearly Summary — {THIS_YEAR}</Text>
          {yearlyData.filter(m => m.expected > 0).map(m => {
            const pct = m.expected > 0 ? Math.round((m.earned / m.expected) * 100) : 0;
            return (
              <View key={m.month} style={styles.yearRow}>
                <Text style={styles.yearMonth}>{m.label}</Text>
                <View style={styles.yearBarBg}>
                  <View style={[styles.yearBarFill, {
                    width: `${pct}%` as any,
                    backgroundColor: pct >= 100 ? GREEN : pct >= 60 ? PRIMARY : AMBER,
                  }]} />
                </View>
                <Text style={styles.yearAmount}>{formatRupee(m.earned)}</Text>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function getTimeOfDay(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },

  greeting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greetingLabel: { fontSize: 13, color: TEXT_SECONDARY },
  greetingTitle: { fontSize: 22, fontWeight: '800', color: TEXT_PRIMARY },
  dateChip: { backgroundColor: PRIMARY_LIGHT, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  dateText: { fontSize: 13, fontWeight: '700', color: PRIMARY },

  earningsCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    backgroundColor: PRIMARY,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  earningsTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  earningsLabel: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  earningsAmount: { fontSize: 36, fontWeight: '900', color: '#fff' },
  earningsExpected: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  earningsIconBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  progressBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  progressPct: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: '700' },
  progressRemaining: { fontSize: 12, color: 'rgba(255,255,255,0.65)' },
  paymentStatusRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: 12 },
  paymentStatusItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  paymentStatusText: { fontSize: 12, color: '#fff', fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: CARD_BG, borderRadius: 16, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  statIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statNum: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY },
  statLabel: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 2 },

  card: { backgroundColor: CARD_BG, borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 16 },

  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 6, marginBottom: 10 },
  barGroup: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barWrapper: { width: '100%', height: 90, justifyContent: 'flex-end', position: 'relative' },
  barExpected: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#E5E7EB', borderRadius: 4 },
  barEarned: { position: 'absolute', bottom: 0, left: 0, right: 0, borderRadius: 4 },
  barLabel: { fontSize: 10, color: TEXT_SECONDARY, marginTop: 4 },
  barAmount: { fontSize: 9, color: TEXT_SECONDARY, marginTop: 1 },
  chartLegend: { flexDirection: 'row', gap: 16, justifyContent: 'flex-end' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, color: TEXT_SECONDARY },

  yearRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  yearMonth: { width: 32, fontSize: 12, color: TEXT_SECONDARY, fontWeight: '600' },
  yearBarBg: { flex: 1, height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden', marginHorizontal: 10 },
  yearBarFill: { height: '100%', borderRadius: 4 },
  yearAmount: { width: 44, fontSize: 11, color: TEXT_PRIMARY, fontWeight: '700', textAlign: 'right' },
});
