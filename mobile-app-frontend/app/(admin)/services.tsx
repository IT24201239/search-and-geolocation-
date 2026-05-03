import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, StatusBar, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

export default function AdminServicesScreen() {
  const router = useRouter();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/services`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string, currentStatus: boolean) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/services/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ approved: !currentStatus })
      });
      if (res.ok) {
        Alert.alert('Success', currentStatus ? 'Service rejected' : 'Service approved');
        fetchServices();
      }
    } catch (err) {
      console.error(err);
    }
  };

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
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service Approval</Text>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.vendorName}>{item.vendorId?.businessName || item.vendorId?.name}</Text>
              <Text style={styles.serviceName}>{item.name}</Text>
              <Text style={styles.price}>${item.price}</Text>
              <View style={[styles.statusBadge, { backgroundColor: item.approved ? '#dcfce7' : '#fee2e2' }]}>
                <Text style={[styles.statusText, { color: item.approved ? '#16a34a' : '#ef4444' }]}>
                  {item.approved ? 'Approved' : 'Pending'}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={[styles.approveBtn, item.approved && styles.rejectBtn]} 
              onPress={() => handleApprove(item._id, item.approved)}
            >
              <Text style={styles.approveBtnText}>{item.approved ? 'Reject' : 'Approve'}</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No services found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 20 },
  backText: { color: '#00ABE4', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  list: { padding: 15 },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 3 },
  cardInfo: { flex: 1 },
  vendorName: { fontSize: 12, color: '#00ABE4', fontWeight: '700' },
  serviceName: { fontSize: 16, fontWeight: '700', color: '#03045E', marginTop: 2 },
  price: { fontSize: 14, fontWeight: '800', color: '#5A7FA8', marginTop: 4 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  approveBtn: { backgroundColor: '#00ABE4', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 12 },
  rejectBtn: { backgroundColor: '#ef4444' },
  approveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#5A7FA8' }
});
