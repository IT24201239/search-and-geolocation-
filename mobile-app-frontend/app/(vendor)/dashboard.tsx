import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Dimensions, ActivityIndicator
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');
export default function VendorDashboardScreen() {
  const router = useRouter();
  const [vendor, setVendor] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const userRes = await fetch(`${API}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        setVendor(userData);
        const reviewsRes = await fetch(`${API}/api/reviews?vendorId=${userData._id}`);
        if (reviewsRes.ok) setReviews(await reviewsRes.json());
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace('/(auth)/login');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  if (!vendor) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 18, color: '#03045E' }}>Session expired. Please login again.</Text>
        <TouchableOpacity style={styles.logoutBtnSmall} onPress={handleLogout}>
          <Text style={styles.logoutTextSmall}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blob1} />
          <View style={styles.blob2} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.vendorInfo}>
            <View style={styles.avatarWrap}>
              <Text style={styles.avatarInitial}>{vendor.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.vendorName}>{vendor.name}</Text>
              <Text style={styles.vendorCategory}>{vendor.businessName || 'Vendor / Guide'}</Text>
              <Text style={styles.vendorLocation}>📍 {vendor.location || 'Local'}</Text>
              {/* Verification Badge */}
              {vendor.verificationStatus === 'verified' && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✅ Verified Vendor</Text>
                </View>
              )}
              {vendor.verificationStatus === 'pending' && (
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingText}>⏳ Verification Pending</Text>
                </View>
              )}
              {(!vendor.verificationStatus || vendor.verificationStatus === 'unverified') && (
                <View style={styles.unverifiedBadge}>
                  <Text style={styles.unverifiedText}>❌ Not Verified</Text>
                </View>
              )}
            </View>
            <TouchableOpacity style={styles.logoutBtnSmall} onPress={handleLogout}>
              <Text style={styles.logoutTextSmall}>Logout</Text>
            </TouchableOpacity>
          </View>

          {/* Earnings Row (Placeholder for now) */}
          <View style={styles.earningsRow}>
            <View style={styles.earningCard}>
              <Text style={styles.earningLabel}>Total Earnings</Text>
              <Text style={styles.earningVal}>$0</Text>
            </View>
            <View style={[styles.earningCard, { backgroundColor: 'rgba(245,158,11,0.1)' }]}>
              <Text style={styles.earningLabel}>Pending Payout</Text>
              <Text style={[styles.earningVal, { color: '#b45309' }]}>$0</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance</Text>
          <View style={styles.statsRow}>
            {[
              { icon: '⭐', val: avgRating, label: 'Rating', route: '/(vendor)/profile' },
              { icon: '💬', val: reviews.length, label: 'Reviews', route: '/(vendor)/profile' },
              { icon: '📅', val: 0, label: 'Bookings', route: '/(vendor)/bookings' },
            ].map((s) => (
              <TouchableOpacity 
                key={s.label} 
                style={styles.statCard}
                onPress={() => s.route && router.push(s.route as any)}
                activeOpacity={0.7}
              >
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text style={styles.statVal}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Manage</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: '✏️', label: 'Edit Profile',  onPress: () => router.push('/(vendor)/profile') },
              { icon: '📋', label: 'My Services',   onPress: () => router.push('/(vendor)/services') },
              { icon: '📅', label: 'Bookings',      onPress: () => router.push('/(vendor)/bookings') },
              { icon: '⭐', label: 'My Reviews',    onPress: () => router.push('/(vendor)/reviews') },
            ].map((a) => (
              <TouchableOpacity key={a.label} style={styles.actionCard} onPress={a.onPress} activeOpacity={0.8}>
                <View style={styles.actionIconWrap}><Text style={styles.actionIcon}>{a.icon}</Text></View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.section, { paddingBottom: 40 }]}>
          <TouchableOpacity 
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}
            onPress={() => router.push('/(vendor)/bookings')}
          >
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Recent Bookings</Text>
            <Text style={{ color: '#00ABE4', fontWeight: '700', fontSize: 13 }}>View All →</Text>
          </TouchableOpacity>
          <View style={styles.bookingCard}>
             <Text style={{ color: '#5A7FA8', fontStyle: 'italic', padding: 10 }}>No recent bookings available.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 24, paddingHorizontal: 22,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden',
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.09, shadowRadius: 22, elevation: 10,
  },
  blob1: { position: 'absolute', top: -50, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.1 },
  blob2: { position: 'absolute', bottom: -60, left: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: '#00ABE4', opacity: 0.07 },
  backBtn: { marginBottom: 16 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  vendorInfo: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 22 },
  avatarWrap: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#00ABE4', alignItems: 'center', justifyContent: 'center', shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 7 },
  avatarInitial: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  vendorName: { fontSize: 18, fontWeight: '800', color: '#03045E' },
  vendorCategory: { fontSize: 13, color: '#00ABE4', fontWeight: '700', marginTop: 2 },
  vendorLocation: { fontSize: 12, color: '#5A7FA8', marginTop: 3 },
  logoutBtnSmall: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutTextSmall: { color: '#ef4444', fontSize: 11, fontWeight: '700' },
  earningsRow: { flexDirection: 'row', gap: 12 },
  earningCard: { flex: 1, backgroundColor: 'rgba(0,171,228,0.1)', borderRadius: 16, padding: 14 },
  earningLabel:    { fontSize: 12, color: '#5A7FA8', fontWeight: '600', marginBottom: 6 },
  earningVal:       { fontSize: 22, fontWeight: '800', color: '#00ABE4' },
  verifiedBadge:    { backgroundColor: '#dcfce7', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 4 },
  verifiedText:     { fontSize: 10, fontWeight: '800', color: '#16a34a' },
  pendingBadge:     { backgroundColor: '#fef3c7', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 4 },
  pendingText:      { fontSize: 10, fontWeight: '800', color: '#d97706' },
  unverifiedBadge:  { backgroundColor: '#fee2e2', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 4 },
  unverifiedText:   { fontSize: 10, fontWeight: '800', color: '#ef4444' },
  section: { paddingHorizontal: 20, paddingTop: 22 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 14 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, alignItems: 'center', shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 4 },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statVal: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  statLabel: { fontSize: 11, color: '#5A7FA8', fontWeight: '600', marginTop: 2 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { width: '47%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, alignItems: 'center', shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 4 },
  actionIconWrap: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionIcon: { fontSize: 22 },
  actionLabel: { fontSize: 13, fontWeight: '700', color: '#03045E', textAlign: 'center' },
  bookingCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 18, padding: 14, marginBottom: 12,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 4,
  },
  bookingLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  touristAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  touristInitial: { fontSize: 18, fontWeight: '800', color: '#00ABE4' },
  touristName: { fontSize: 14, fontWeight: '700', color: '#03045E' },
  bookingService: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  bookingRight: { alignItems: 'flex-end', gap: 6 },
  bookingAmount: { fontSize: 15, fontWeight: '800', color: '#03045E' },
  statusBadge: { borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '800' },
});
