import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [loading, setLoading]               = useState(true);
  const [pendingBookings, setPendingBookings] = useState(0);
  const [pendingVendors, setPendingVendors]   = useState(0);
  const [stats, setStats] = useState([
    { icon: '📍', label: 'Locations', val: 0, color: '#00ABE4' },
    { icon: '🏪', label: 'Vendors',   val: 0, color: '#22c55e' },
    { icon: '👥', label: 'Tourists',  val: 0, color: '#f59e0b' },
    { icon: '⭐', label: 'Reviews',   val: 0, color: '#8b5cf6' },
  ]);

  const QUICK_ACTIONS = [
    { icon: '✅', label: 'Trip Approvals',       desc: 'Review & approve bookings',     route: '/(admin)/bookings',             badge: pendingBookings },
    { icon: '🏪', label: 'Vendor Verification',  desc: 'Verify new vendor accounts',    route: '/(admin)/vendor-verification',  badge: pendingVendors },
    { icon: '⭐', label: 'Manage Reviews',        desc: 'Hide, delete, moderate reviews', route: '/(admin)/reviews',              badge: 0 },
    { icon: '📍', label: 'Manage Locations',      desc: 'Add, edit, delete places',      route: '/(admin)/locations',            badge: 0 },
    { icon: '🛍️', label: 'Manage Services',      desc: 'Approve vendor services',       route: '/(admin)/services',             badge: 0 },
    { icon: '👥', label: 'Manage Users',          desc: 'Control user accounts',         route: '/(admin)/users',                badge: 0 },
  ];

  const fetchStats = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [usersRes, locsRes, reviewsRes, bookingsRes, vendorsRes] = await Promise.all([
        fetch(`${API}/api/users`,             { headers }),
        fetch(`${API}/api/location`),
        fetch(`${API}/api/reviews`),
        fetch(`${API}/api/bookings`,          { headers }),
        fetch(`${API}/api/users/pending-vendors`, { headers }),
      ]);

      const users    = await usersRes.json();
      const locs     = await locsRes.json();
      const reviews  = await reviewsRes.json();
      const bookings = await bookingsRes.json();
      const pending  = await vendorsRes.json();

      const vendors  = Array.isArray(users) ? users.filter((u: any) => u.role === 'vendor').length : 0;
      const tourists = Array.isArray(users) ? users.filter((u: any) => u.role === 'tourist').length : 0;

      const awaitingApproval = Array.isArray(bookings)
        ? bookings.filter((b: any) => !b.adminApproved && b.status !== 'Cancelled').length
        : 0;

      setPendingBookings(awaitingApproval);
      setPendingVendors(Array.isArray(pending) ? pending.length : 0);

      setStats([
        { icon: '📍', label: 'Locations', val: Array.isArray(locs)    ? locs.length    : 0, color: '#00ABE4' },
        { icon: '🏪', label: 'Vendors',   val: vendors,                                      color: '#22c55e' },
        { icon: '👥', label: 'Tourists',  val: tourists,                                     color: '#f59e0b' },
        { icon: '⭐', label: 'Reviews',   val: Array.isArray(reviews) ? reviews.length : 0, color: '#8b5cf6' },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchStats(); }, []));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blob1} />
          <View style={styles.blob2} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(auth)/login')}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerTopRow}>
            <View style={styles.headerIconWrap}>
              <Text style={styles.headerIconEmoji}>👑</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Admin Dashboard</Text>
              <Text style={styles.headerSub}>WanderMate Control Panel</Text>
            </View>
            <TouchableOpacity style={styles.logoutBtn} onPress={async () => { await AsyncStorage.clear(); router.replace('/(auth)/login'); }}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* Alert row */}
          {(pendingBookings > 0 || pendingVendors > 0) && (
            <View style={styles.alertBar}>
              <Text style={styles.alertText}>
                🔔 {pendingBookings > 0 ? `${pendingBookings} trip(s) awaiting approval` : ''}
                {pendingBookings > 0 && pendingVendors > 0 ? '  ·  ' : ''}
                {pendingVendors > 0 ? `${pendingVendors} vendor(s) to verify` : ''}
              </Text>
            </View>
          )}

          <View style={styles.statusBar}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>System Online · All services running</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          {loading ? <ActivityIndicator color="#00ABE4" style={{ marginVertical: 20 }} /> : (
            <View style={styles.statsGrid}>
              {stats.map(s => (
                <View key={s.label} style={styles.statCard}>
                  <View style={[styles.statIconWrap, { backgroundColor: `${s.color}20` }]}>
                    <Text style={styles.statIcon}>{s.icon}</Text>
                  </View>
                  <Text style={styles.statVal}>{s.val}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsWrap}>
            {QUICK_ACTIONS.map(a => (
              <TouchableOpacity
                key={a.label}
                style={styles.actionCard}
                onPress={() => router.push(a.route as any)}
                activeOpacity={0.82}
              >
                <View style={styles.actionIconWrap}>
                  <Text style={styles.actionIcon}>{a.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionLabel}>{a.label}</Text>
                  <Text style={styles.actionDesc}>{a.desc}</Text>
                </View>
                {a.badge > 0 && (
                  <View style={styles.badgeWrap}>
                    <Text style={styles.badgeText}>{a.badge}</Text>
                  </View>
                )}
                <Text style={styles.actionArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#E9F1FA' },
  header:         { backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 24, paddingHorizontal: 22, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', elevation: 10 },
  blob1:          { position: 'absolute', top: -50, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.1 },
  blob2:          { position: 'absolute', bottom: -60, left: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.07 },
  backBtn:        { marginBottom: 16 },
  backText:       { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTopRow:   { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  headerIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerIconEmoji:{ fontSize: 28 },
  headerTitle:    { fontSize: 22, fontWeight: '800', color: '#03045E' },
  headerSub:      { fontSize: 13, color: '#5A7FA8', marginTop: 2 },
  alertBar:       { backgroundColor: '#fef3c7', borderRadius: 12, padding: 10, marginBottom: 12 },
  alertText:      { fontSize: 12, fontWeight: '700', color: '#d97706' },
  statusBar:      { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(34,197,94,0.1)', borderRadius: 50, paddingHorizontal: 14, paddingVertical: 7, alignSelf: 'flex-start' },
  statusDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e' },
  statusText:     { fontSize: 12, color: '#16a34a', fontWeight: '700' },
  logoutBtn:      { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText:     { color: '#ef4444', fontSize: 12, fontWeight: '700' },
  section:        { paddingHorizontal: 20, paddingTop: 24 },
  sectionTitle:   { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 14 },
  statsGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard:       { flex: 1, backgroundColor: '#FFF', borderRadius: 20, padding: 16, alignItems: 'center', elevation: 4, minWidth: '40%' },
  statIconWrap:   { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statIcon:       { fontSize: 24 },
  statVal:        { fontSize: 26, fontWeight: '800', color: '#03045E' },
  statLabel:      { fontSize: 12, color: '#5A7FA8', fontWeight: '600', marginTop: 3 },
  actionsWrap:    { gap: 12 },
  actionCard:     { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, elevation: 4 },
  actionIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  actionIcon:     { fontSize: 22 },
  actionLabel:    { fontSize: 14, fontWeight: '700', color: '#03045E' },
  actionDesc:     { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  actionArrow:    { fontSize: 22, color: '#00ABE4', fontWeight: '700' },
  badgeWrap:      { backgroundColor: '#ef4444', borderRadius: 10, minWidth: 22, height: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText:      { color: '#FFF', fontSize: 11, fontWeight: '800' },
});
