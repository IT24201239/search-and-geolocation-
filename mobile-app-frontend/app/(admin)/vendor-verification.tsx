import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const TABS = ['All', 'Pending', 'Verified'];

export default function VendorVerificationScreen() {
  const router = useRouter();
  const [vendors, setVendors]     = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('Pending');

  const fetchVendors = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/users/all-vendors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setVendors(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchVendors(); }, []));

  const handleVerify = async (id: string, action: 'verify' | 'reject') => {
    const label = action === 'verify' ? 'Verify' : 'Reject';
    Alert.alert(`${label} Vendor`, `Are you sure you want to ${label.toLowerCase()} this vendor?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: label, style: action === 'verify' ? 'default' : 'destructive', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        const res = await fetch(`${API}/api/users/${id}/verify`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ action })
        });
        if (res.ok) fetchVendors();
        else Alert.alert('Error', 'Action failed');
      }}
    ]);
  };

  const filtered = vendors.filter(v => {
    if (activeTab === 'All')      return true;
    if (activeTab === 'Pending')  return v.verificationStatus === 'pending';
    if (activeTab === 'Verified') return v.verificationStatus === 'verified';
    return true;
  });

  const getStatusStyle = (status: string) => {
    if (status === 'verified')   return { bg: '#dcfce7', text: '#16a34a', label: '✅ Verified' };
    if (status === 'pending')    return { bg: '#fef3c7', text: '#d97706', label: '⏳ Pending' };
    return { bg: '#fee2e2', text: '#ef4444', label: '❌ Unverified' };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vendor Verification</Text>
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingBadgeText}>
            {vendors.filter(v => v.verificationStatus === 'pending').length} pending
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchVendors(); }} />}
          ListEmptyComponent={<Text style={styles.emptyText}>No vendors found.</Text>}
          renderItem={({ item }) => {
            const s = getStatusStyle(item.verificationStatus);
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{(item.businessName || item.name || '?')[0].toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bizName}>{item.businessName || item.name}</Text>
                    <Text style={styles.vendorEmail}>{item.email}</Text>
                    {item.location ? <Text style={styles.location}>📍 {item.location}</Text> : null}
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                    <Text style={[styles.statusText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>

                {item.businessDescription ? (
                  <Text style={styles.bizDesc} numberOfLines={2}>{item.businessDescription}</Text>
                ) : null}

                <Text style={styles.joinDate}>
                  Registered: {new Date(item.createdAt).toLocaleDateString()}
                </Text>

                {item.verificationStatus === 'pending' && (
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.verifyBtn} onPress={() => handleVerify(item._id, 'verify')}>
                      <Text style={styles.verifyBtnText}>✓ Verify</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.rejectBtn} onPress={() => handleVerify(item._id, 'reject')}>
                      <Text style={styles.rejectBtnText}>✕ Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {item.verificationStatus === 'verified' && (
                  <TouchableOpacity style={styles.revokeBtn} onPress={() => handleVerify(item._id, 'reject')}>
                    <Text style={styles.revokeBtnText}>Revoke Verification</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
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
  tabsRow:          { flexDirection: 'row', backgroundColor: '#FFF', paddingHorizontal: 16, paddingBottom: 14, gap: 10 },
  tab:              { flex: 1, paddingVertical: 8, borderRadius: 12, backgroundColor: '#E9F1FA', alignItems: 'center' },
  tabActive:        { backgroundColor: '#00ABE4' },
  tabText:          { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  tabTextActive:    { color: '#FFF' },
  list:             { padding: 16 },
  card:             { backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 14, elevation: 3 },
  cardTop:          { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  avatar:           { width: 48, height: 48, borderRadius: 24, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  avatarText:       { fontSize: 20, fontWeight: '800', color: '#00ABE4' },
  bizName:          { fontSize: 16, fontWeight: '800', color: '#03045E' },
  vendorEmail:      { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  location:         { fontSize: 12, color: '#8AABCC', marginTop: 2 },
  statusBadge:      { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statusText:       { fontSize: 10, fontWeight: '800' },
  bizDesc:          { fontSize: 13, color: '#5A7FA8', marginBottom: 8, lineHeight: 18 },
  joinDate:         { fontSize: 11, color: '#8AABCC', marginBottom: 12 },
  actionRow:        { flexDirection: 'row', gap: 10 },
  verifyBtn:        { flex: 1, backgroundColor: '#dcfce7', paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  verifyBtnText:    { color: '#16a34a', fontWeight: '800', fontSize: 13 },
  rejectBtn:        { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  rejectBtnText:    { color: '#ef4444', fontWeight: '800', fontSize: 13 },
  revokeBtn:        { paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#fca5a5', alignItems: 'center' },
  revokeBtnText:    { color: '#ef4444', fontWeight: '700', fontSize: 13 },
  emptyText:        { textAlign: 'center', marginTop: 60, color: '#5A7FA8', fontSize: 15 },
});
