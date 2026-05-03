import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const TABS = ['All', 'Pending', 'Confirmed', 'Cancelled', 'Completed'];

const STATUS_COLORS: any = {
  Confirmed: { bg: '#dcfce7', text: '#16a34a' },
  Pending:   { bg: '#fef3c7', text: '#d97706' },
  Cancelled: { bg: '#fee2e2', text: '#ef4444' },
  Completed: { bg: '#e0f2fe', text: '#0369a1' },
};

export default function VendorBookingsScreen() {
  const router = useRouter();
  const [bookings, setBookings]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab]   = useState('All');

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

  const updateStatus = async (id: string, status: string) => {
    const label = status === 'Confirmed' ? 'Confirm' : 'Cancel';
    Alert.alert(`${label} Booking`, `${label} this booking?`, [
      { text: 'No', style: 'cancel' },
      { text: label, style: status === 'Cancelled' ? 'destructive' : 'default', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        const res = await fetch(`${API}/api/bookings/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status })
        });
        if (res.ok) fetchBookings();
        else Alert.alert('Error', 'Could not update booking');
      }}
    ]);
  };

  const filtered = activeTab === 'All' ? bookings : bookings.filter(b => b.status === activeTab);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingBadgeText}>
            {bookings.filter(b => b.status === 'Pending').length} new
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsWrap}>
        <FlatList
          horizontal
          data={TABS}
          keyExtractor={i => i}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.tab, activeTab === item && styles.tabActive]}
              onPress={() => setActiveTab(item)}
            >
              <Text style={[styles.tabText, activeTab === item && styles.tabTextActive]}>{item}</Text>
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
          ListEmptyComponent={<Text style={styles.emptyText}>No bookings in this category.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.touristName}>{item.touristId?.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status]?.bg || '#E9F1FA' }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status]?.text || '#5A7FA8' }]}>
                    {item.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.serviceName}>{item.serviceId?.name}</Text>

              <View style={styles.detailsRow}>
                <Text style={styles.detail}>📅 {item.date}</Text>
                <Text style={styles.detail}>⏱ {item.time}</Text>
                <Text style={[styles.detail, { color: '#00ABE4', fontWeight: '800' }]}>${item.price}</Text>
              </View>

              {item.notes ? <Text style={styles.notes}>💬 {item.notes}</Text> : null}

              {/* Admin approval status */}
              <View style={styles.approvalRow}>
                <Text style={styles.approvalText}>
                  {item.adminApproved ? '✅ Admin Approved' : '⏳ Awaiting Admin Approval'}
                </Text>
                <Text style={[styles.paymentText, { color: item.paymentStatus === 'Paid' ? '#16a34a' : '#d97706' }]}>
                  💳 {item.paymentStatus}
                </Text>
              </View>

              {item.status === 'Pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.confirmBtn} onPress={() => updateStatus(item._id, 'Confirmed')}>
                    <Text style={styles.confirmBtnText}>✓ Confirm</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => updateStatus(item._id, 'Cancelled')}>
                    <Text style={styles.cancelBtnText}>✕ Cancel</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#E9F1FA' },
  header:           { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 10 },
  backText:         { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:      { fontSize: 20, fontWeight: '800', color: '#03045E', flex: 1 },
  pendingBadge:     { backgroundColor: '#fef3c7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  pendingBadgeText: { fontSize: 11, fontWeight: '800', color: '#d97706' },
  tabsWrap:         { backgroundColor: '#FFF', paddingVertical: 12 },
  tab:              { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E9F1FA' },
  tabActive:        { backgroundColor: '#00ABE4' },
  tabText:          { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  tabTextActive:    { color: '#FFF' },
  list:             { padding: 16 },
  card:             { backgroundColor: '#FFF', padding: 16, borderRadius: 20, marginBottom: 12, elevation: 3 },
  cardTop:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  touristName:      { fontSize: 16, fontWeight: '800', color: '#03045E' },
  statusBadge:      { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText:       { fontSize: 11, fontWeight: '800' },
  serviceName:      { fontSize: 14, color: '#5A7FA8', fontWeight: '600', marginBottom: 10 },
  detailsRow:       { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 10, marginBottom: 8 },
  detail:           { fontSize: 12, color: '#8AABCC' },
  notes:            { fontSize: 12, color: '#5A7FA8', marginBottom: 8, fontStyle: 'italic' },
  approvalRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  approvalText:     { fontSize: 11, fontWeight: '600', color: '#5A7FA8' },
  paymentText:      { fontSize: 11, fontWeight: '700' },
  actionRow:        { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 12 },
  confirmBtn:       { flex: 1, backgroundColor: '#dcfce7', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  confirmBtnText:   { color: '#16a34a', fontWeight: '800', fontSize: 13 },
  cancelBtn:        { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  cancelBtnText:    { color: '#ef4444', fontWeight: '800', fontSize: 13 },
  emptyText:        { textAlign: 'center', marginTop: 60, color: '#5A7FA8', fontSize: 15 },
});
