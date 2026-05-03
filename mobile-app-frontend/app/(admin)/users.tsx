import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, Alert, TextInput
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

export default function ManageUsersScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState((role as string) || 'all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const verifyVendor = async (id: string) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/users/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ verified: true })
      });
      if (res.ok) {
        setUsers(users.map((u: any) => u._id === id ? { ...u, verified: true } : u));
        Alert.alert("Success", "Vendor verified successfully");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id: string, name: string) => {
    Alert.alert(
      "Delete User",
      `Are you sure you want to delete ${name}?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const res = await fetch(`${API}/api/users/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                setUsers(users.filter((u: any) => u._id !== id));
              }
            } catch (err) {
              console.error(err);
            }
          }
        }
      ]
    );
  };

  const filteredUsers = users.filter((u: any) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const renderUser = ({ item }: { item: any }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: item.role === 'admin' ? '#ef4444' : item.role === 'vendor' ? '#22c55e' : '#00ABE4' }]}>
          <Text style={styles.roleText}>{item.role.toUpperCase()}</Text>
        </View>
        {item.role === 'vendor' && (
          <Text style={[styles.verifyStatus, { color: item.verified ? '#22c55e' : '#f59e0b' }]}>
            {item.verified ? '✓ Verified' : '⏳ Pending Verification'}
          </Text>
        )}
      </View>
      <View style={styles.actionsRow}>
        {item.role === 'vendor' && !item.verified && (
          <TouchableOpacity style={styles.verifyBtn} onPress={() => verifyVendor(item._id)}>
            <Text style={styles.verifyBtnText}>Verify</Text>
          </TouchableOpacity>
        )}
        {item.role !== 'admin' && (
          <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteUser(item._id, item.name)}>
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace('/(admin)/dashboard')}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Manage Users</Text>
      </View>

      <TextInput
        style={styles.searchBar}
        placeholder="Search users..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {['all', 'vendor', 'tourist'].map((role) => (
          <TouchableOpacity 
            key={role} 
            style={[styles.filterBtn, filterRole === role && styles.filterBtnActive]}
            onPress={() => setFilterRole(role)}
          >
            <Text style={[styles.filterBtnText, filterRole === role && styles.filterBtnTextActive]}>
              {role.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item._id}
          renderItem={renderUser}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No users found</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 20 },
  backText: { color: '#00ABE4', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  searchBar: { margin: 15, backgroundColor: '#FFF', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#CAE3F7' },
  filterRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 15, marginBottom: 10 },
  filterBtn: { flex: 1, backgroundColor: '#FFF', paddingVertical: 8, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#CAE3F7' },
  filterBtnActive: { backgroundColor: '#00ABE4', borderColor: '#00ABE4' },
  filterBtnText: { fontSize: 11, fontWeight: '700', color: '#5A7FA8' },
  filterBtnTextActive: { color: '#FFF' },
  list: { padding: 15 },
  userCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 3 },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700', color: '#03045E' },
  userEmail: { fontSize: 13, color: '#5A7FA8', marginTop: 2 },
  roleBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5, marginTop: 5 },
  roleText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  verifyStatus: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  verifyBtn: { backgroundColor: '#dcfce7', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  verifyBtnText: { color: '#22c55e', fontWeight: '700', fontSize: 12 },
  deleteBtn: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  deleteBtnText: { color: '#ef4444', fontWeight: '700', fontSize: 12 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#5A7FA8' }
});
