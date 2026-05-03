import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const STATUS_COLORS: any = {
  Pending:   { bg: '#fef3c7', text: '#d97706' },
  Confirmed: { bg: '#dcfce7', text: '#16a34a' },
  Cancelled: { bg: '#fee2e2', text: '#ef4444' },
  Completed: { bg: '#e0f2fe', text: '#0369a1' },
};

const FILTERS = ['All', 'Pending', 'Confirmed', 'Cancelled', 'Completed'];

export default function AdminBookingsScreen() {
  const router = useRouter();
  const [bookings, setBookings]   = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const fetchBookings = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setBookings(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchBookings(); }, []));

  const approveBooking = async (id: string) => {
    Alert.alert('Approve Booking', 'Approve this trip booking?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', style: 'default', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        const res = await fetch(`${API}/api/bookings/${id}/admin-approve`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) fetchBookings();
        else Alert.alert('Error', 'Could not approve booking');
      }}
    ]);
  };

  const filtered = activeFilter === 'All'
    ? bookings
    : bookings.filter(b => b.status === activeFilter);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip Approvals</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {bookings.filter(b => !b.adminApproved && b.status !== 'Cancelled').length}
          </Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterWrap}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={i => i}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, activeFilter === item && styles.filterChipActive]}
              onPress={() => setActiveFilter(item)}
            >
              <Text style={[styles.filterChipText, activeFilter === item && styles.filterChipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchBookings(); }} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No bookings found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* Status Row */}
              <View style={styles.cardTop}>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status]?.bg || '#E9F1FA' }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status]?.text || '#5A7FA8' }]}>
                    {item.status}
                  </Text>
                </View>
                {item.adminApproved ? (
                  <View style={styles.approvedBadge}>
                    <Text style={styles.approvedText}>✅ Admin Approved</Text>
                  </View>
                ) : item.status !== 'Cancelled' ? (
                  <View style={styles.pendingApproveBadge}>
                    <Text style={styles.pendingApproveText}>⏳ Awaiting Approval</Text>
                  </View>
                ) : null}
              </View>

              {/* Tourist & Vendor */}
              <Text style={styles.cardService}>{item.serviceId?.name || 'Service'}</Text>
              <View style={styles.infoRow}>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>TOURIST</Text>
                  <Text style={styles.infoValue}>{item.touristId?.name || '—'}</Text>
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>VENDOR</Text>
                  <Text style={styles.infoValue}>{item.vendorId?.businessName || item.vendorId?.name || '—'}</Text>
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>PRICE</Text>
                  <Text style={[styles.infoValue, { color: '#00ABE4' }]}>${item.price}</Text>
                </View>
              </View>

              <View style={styles.dateRow}>
                <Text style={styles.dateText}>📅 {item.date}  ⏱ {item.time}</Text>
                <Text style={styles.paymentText}>
                  {item.paymentStatus === 'Paid' ? '💰 Paid' : '💳 Unpaid'}
                </Text>
              </View>

              {/* Approve Button */}
              {!item.adminApproved && item.status !== 'Cancelled' && (
                <TouchableOpacity style={styles.approveBtn} onPress={() => approveBooking(item._id)}>
                  <Text style={styles.approveBtnText}>✓ Approve Trip</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: '#E9F1FA' },
  header:               { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 12 },
  backText:             { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:          { fontSize: 20, fontWeight: '800', color: '#03045E', flex: 1 },
  countBadge:           { backgroundColor: '#ef4444', borderRadius: 12, minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  countText:            { color: '#FFF', fontSize: 11, fontWeight: '800' },
  filterWrap:           { backgroundColor: '#FFF', paddingHorizontal: 16, paddingBottom: 14, paddingTop: 4 },
  filterChip:           { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E9F1FA', marginRight: 8 },
  filterChipActive:     { backgroundColor: '#00ABE4' },
  filterChipText:       { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  filterChipTextActive: { color: '#FFF' },
  list:                 { padding: 16 },
  card:                 { backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 14, elevation: 3 },
  cardTop:              { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  statusBadge:          { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText:           { fontSize: 11, fontWeight: '800' },
  approvedBadge:        { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#dcfce7' },
  approvedText:         { fontSize: 11, fontWeight: '700', color: '#16a34a' },
  pendingApproveBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#fef9c3' },
  pendingApproveText:   { fontSize: 11, fontWeight: '700', color: '#ca8a04' },
  cardService:          { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  infoRow:              { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  infoBlock:            { gap: 3 },
  infoLabel:            { fontSize: 9, fontWeight: '800', color: '#8AABCC' },
  infoValue:            { fontSize: 13, fontWeight: '700', color: '#03045E' },
  dateRow:              { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 12 },
  dateText:             { fontSize: 12, color: '#5A7FA8' },
  paymentText:          { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  approveBtn:           { marginTop: 14, backgroundColor: '#03045E', borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  approveBtnText:       { color: '#FFF', fontWeight: '800', fontSize: 14 },
  emptyText:            { textAlign: 'center', marginTop: 60, color: '#5A7FA8', fontSize: 15 },
});
