import {
    Bell,
    ChevronRight,
    Edit3,
    HelpCircle,
    LogOut,
    Mail,
    Phone,
    Shield,
    Star,
    UserCircle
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
const RED = '#EF4444';
const RED_LIGHT = '#FEF2F2';

const menuSections = [
  {
    title: 'Account',
    items: [
      { icon: Bell, label: 'Notifications', color: '#F59E0B', bg: '#FFFBEB', badge: '3' },
      { icon: Shield, label: 'Privacy & Security', color: '#10B981', bg: '#ECFDF5' },
      { icon: Star, label: 'Subscription', color: '#8B5CF6', bg: '#F5F3FF' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: HelpCircle, label: 'Help & Support', color: '#3B82F6', bg: '#EFF6FF' },
    ],
  },
];

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Edit3 size={18} color={PRIMARY} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <UserCircle size={56} color={PRIMARY} />
            </View>
            <View style={styles.onlineDot} />
          </View>
          <Text style={styles.profileName}>Miller Johnson</Text>
          <Text style={styles.profileRole}>System Administrator</Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Centers</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>1,248</Text>
              <Text style={styles.statLabel}>Students</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>5 yrs</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>
          </View>
        </View>

        {/* Contact Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Contact Info</Text>
          <View style={styles.contactItem}>
            <View style={[styles.contactIcon, { backgroundColor: PRIMARY_LIGHT }]}>
              <Mail size={16} color={PRIMARY} />
            </View>
            <View>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue}>miller.johnson@scm.edu</Text>
            </View>
          </View>
          <View style={[styles.contactItem, { borderBottomWidth: 0 }]}>
            <View style={[styles.contactIcon, { backgroundColor: '#ECFDF5' }]}>
              <Phone size={16} color="#10B981" />
            </View>
            <View>
              <Text style={styles.contactLabel}>Phone</Text>
              <Text style={styles.contactValue}>+1 (555) 234-5678</Text>
            </View>
          </View>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item, index) => {
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.menuItem,
                    index < section.items.length - 1 && styles.menuBorder,
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuIcon, { backgroundColor: item.bg }]}>
                    <Icon size={18} color={item.color} />
                  </View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <View style={styles.menuRight}>
                    {item.badge && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    )}
                    <ChevronRight size={16} color={TEXT_SECONDARY} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.8}>
          <LogOut size={18} color={RED} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>SCM v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20, paddingBottom: 40 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileCard: {
    backgroundColor: CARD_BG,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarWrapper: { position: 'relative', marginBottom: 12 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: CARD_BG,
  },
  profileName: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
  profileRole: { fontSize: 13, color: TEXT_SECONDARY, marginTop: 4, marginBottom: 20 },
  statsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800', color: PRIMARY },
  statLabel: { fontSize: 11, color: TEXT_SECONDARY, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#E5E7EB' },

  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: TEXT_SECONDARY, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },

  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  contactIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  contactLabel: { fontSize: 11, color: TEXT_SECONDARY },
  contactValue: { fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY, marginTop: 1 },

  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  menuIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: TEXT_PRIMARY },
  menuRight: { flexDirection: 'row', alignItems: 'center' },
  badge: { backgroundColor: '#EF4444', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, marginRight: 8 },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: RED_LIGHT,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 16,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: RED, marginLeft: 8 },
  version: { textAlign: 'center', fontSize: 12, color: TEXT_SECONDARY },
});
