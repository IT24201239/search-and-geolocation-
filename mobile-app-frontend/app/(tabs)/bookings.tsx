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
  Confirmed: { bg: '#e0f2fe', text: '#0369a1' },
  Cancelled: { bg: '#fee2e2', text: '#ef4444' },
  Completed: { bg: '#dcfce7', text: '#16a34a' },
};

const TABS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function TouristBookingsScreen() {
  const router = useRouter();
  const [bookings, setBookings]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab]   = useState('All');

  const fetchBookings = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${API}/api/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setBookings(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchBookings(); }, []));

  const cancelBooking = async (id: string) => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this booking?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes, Cancel', style: 'destructive', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        const res = await fetch(`${API}/api/bookings/${id}/cancel`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) fetchBookings();
        else Alert.alert('Error', 'Could not cancel booking');
      }}
    ]);
  };

  const filtered = activeTab === 'All' ? bookings : bookings.filter(b => b.status === activeTab);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <TouchableOpacity
          style={styles.newBtn}
          onPress={() => router.push('/(tourist)/create-booking' as any)}
        >
          <Text style={styles.newBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Filter */}
      <View style={styles.tabsContainer}>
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

      <FlatList
        data={filtered}
        keyExtractor={item => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchBookings(); }} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>No bookings found.</Text>
            <TouchableOpacity style={styles.exploreBtn} onPress={() => router.push('/(tourist)/create-booking' as any)}>
              <Text style={styles.exploreBtnText}>Create a Booking</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Status Row */}
            <View style={styles.cardTop}>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status]?.bg || '#E9F1FA' }]}>
                <Text style={[styles.statusText, { color: STATUS_COLORS[item.status]?.text || '#5A7FA8' }]}>
                  {item.status}
                </Text>
              </View>
              {item.adminApproved && item.status !== 'Cancelled' && (
                <View style={styles.approvedBadge}><Text style={styles.approvedText}>✅ Admin Approved</Text></View>
              )}
              {!item.adminApproved && item.status === 'Confirmed' && (
                <View style={styles.pendingBadge}><Text style={styles.pendingText}>⏳ Awaiting Admin</Text></View>
              )}
            </View>

            <Text style={styles.serviceName}>{item.serviceId?.name || 'Service'}</Text>
            <Text style={styles.vendorName}>{item.vendorId?.businessName || item.vendorId?.name}</Text>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>DATE</Text>
                <Text style={styles.detailValue}>{item.date}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>TIME</Text>
                <Text style={styles.detailValue}>{item.time}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>PRICE</Text>
                <Text style={[styles.detailValue, { color: '#00ABE4' }]}>${item.price}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>PAYMENT</Text>
                <Text style={[styles.detailValue, { color: item.paymentStatus === 'Paid' ? '#16a34a' : '#d97706' }]}>
                  {item.paymentStatus}
                </Text>
              </View>
            </View>

            {item.notes ? <Text style={styles.notes}>📝 {item.notes}</Text> : null}

            {/* Action Buttons */}
            <View style={styles.btnRow}>
              {/* Pay Now — only if admin approved + confirmed + unpaid */}
              {item.adminApproved && item.status === 'Confirmed' && item.paymentStatus === 'Unpaid' && (
                <TouchableOpacity
                  style={styles.payBtn}
                  onPress={() => router.push({ pathname: '/(tourist)/payment', params: { bookingId: item._id, amount: item.price, serviceName: item.serviceId?.name } } as any)}
                >
                  <Text style={styles.payBtnText}>💳 Pay Now</Text>
                </TouchableOpacity>
              )}
              {/* Cancel — only for pending bookings */}
              {item.status === 'Pending' && (
                <TouchableOpacity style={styles.cancelBtn} onPress={() => cancelBooking(item._id)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#E9F1FA' },
  header:         { padding: 22, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle:    { fontSize: 24, fontWeight: '800', color: '#03045E' },
  newBtn:         { backgroundColor: '#00ABE4', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  newBtnText:     { color: '#FFF', fontWeight: '800', fontSize: 13 },
  tabsContainer:  { backgroundColor: '#FFF', paddingVertical: 12 },
  tab:            { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: '#E9F1FA' },
  tabActive:      { backgroundColor: '#00ABE4' },
  tabText:        { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  tabTextActive:  { color: '#FFF' },
  list:           { padding: 16 },
  card:           { backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 14, elevation: 3 },
  cardTop:        { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  statusBadge:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText:     { fontSize: 11, fontWeight: '800' },
  approvedBadge:  { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#dcfce7' },
  approvedText:   { fontSize: 10, fontWeight: '700', color: '#16a34a' },
  pendingBadge:   { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: '#fef9c3' },
  pendingText:    { fontSize: 10, fontWeight: '700', color: '#ca8a04' },
  serviceName:    { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 2 },
  vendorName:     { fontSize: 12, color: '#00ABE4', fontWeight: '700', marginBottom: 12 },
  detailsRow:     { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 12, marginBottom: 8 },
  detailItem:     { gap: 3 },
  detailLabel:    { fontSize: 9, fontWeight: '800', color: '#8AABCC' },
  detailValue:    { fontSize: 12, fontWeight: '700', color: '#03045E' },
  notes:          { fontSize: 12, color: '#5A7FA8', marginBottom: 10 },
  btnRow:         { flexDirection: 'row', gap: 10, marginTop: 4 },
  payBtn:         { flex: 1, backgroundColor: '#03045E', paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  payBtnText:     { color: '#FFF', fontWeight: '800', fontSize: 13 },
  cancelBtn:      { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: '#fca5a5', alignItems: 'center' },
  cancelBtnText:  { color: '#ef4444', fontWeight: '700', fontSize: 13 },
  emptyWrap:      { alignItems: 'center', marginTop: 80 },
  emptyIcon:      { fontSize: 60, marginBottom: 16 },
  emptyText:      { fontSize: 16, color: '#5A7FA8', marginBottom: 20 },
  exploreBtn:     { backgroundColor: '#00ABE4', paddingVertical: 12, paddingHorizontal: 28, borderRadius: 15 },
  exploreBtnText: { color: '#FFF', fontWeight: '700' },
});
