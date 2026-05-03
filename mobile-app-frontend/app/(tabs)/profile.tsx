import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Switch, Dimensions, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notificationsOn, setNotificationsOn] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/(auth)/login');
        return;
      }
      const res = await fetch(`${API}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        router.replace('/(auth)/login');
      }
    } catch (e) {
      console.error(e);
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

  const MENU_ITEMS = [
    { icon: '🗺️', label: 'My Trips', desc: 'View all your trips', route: '/(tourist)/my-trips' },
    { icon: '❤️', label: 'Saved Places', desc: 'Your bookmarked locations', route: '/(tourist)/saved' },
    { icon: '⭐', label: 'My Reviews', desc: 'Reviews you have written', route: '/(tourist)/reviews' },
    { icon: '🔔', label: 'Notifications', desc: 'Manage alerts', route: '/(tabs)/notifications' },
    { icon: '⚙️', label: 'Settings', desc: 'App preferences', route: '/(tabs)/settings' },
  ];

  if (user?.role === 'admin') {
    MENU_ITEMS.unshift({ icon: '👑', label: 'Admin Panel', desc: 'Access dashboard', route: '/(admin)/dashboard' });
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blob1} />
          <View style={styles.blob2} />
          <Text style={styles.screenTitle}>My Profile</Text>

          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarOuter}>
              <View style={styles.avatar}>
                <Text style={styles.avatarInitial}>{user?.name?.charAt(0) || '?'}</Text>
              </View>
            </View>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user?.role === 'admin' ? '👑' : user?.role === 'vendor' ? '🏪' : '🧳'} {user?.role?.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Quick Notification Toggle */}
        <View style={styles.section}>
          <View style={styles.toggleCard}>
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleIcon}>🔔</Text>
              <View>
                <Text style={styles.toggleTitle}>Push Notifications</Text>
                <Text style={styles.toggleDesc}>Get travel alerts & updates</Text>
              </View>
            </View>
            <Switch
              value={notificationsOn}
              onValueChange={setNotificationsOn}
              trackColor={{ false: '#CAE3F7', true: '#00ABE4' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, idx) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.menuItem, idx < MENU_ITEMS.length - 1 && styles.menuItemBorder]}
                onPress={() => item.route && router.push(item.route as any)}
                activeOpacity={0.7}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                </View>
                <View style={styles.menuText}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuDesc}>{item.desc}</Text>
                </View>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <Text style={styles.logoutText}>🚪  Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 28,
    paddingHorizontal: 22, borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    overflow: 'hidden', elevation: 10,
    boxShadow: '0px 8px 24px rgba(3, 4, 94, 0.09)',
  },
  blob1: { position: 'absolute', top: -60, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: '#00ABE4', opacity: 0.09 },
  blob2: { position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: '#00ABE4', opacity: 0.07 },
  screenTitle: { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 24, textAlign: 'center' },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarOuter: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(0,171,228,0.15)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  avatar: { width: 82, height: 82, borderRadius: 41, backgroundColor: '#00ABE4', alignItems: 'center', justifyContent: 'center', elevation: 8, boxShadow: '0px 6px 14px rgba(0, 171, 228, 0.35)' },
  avatarInitial: { color: '#FFFFFF', fontSize: 36, fontWeight: '800' },
  userName: { fontSize: 22, fontWeight: '800', color: '#03045E' },
  userEmail: { fontSize: 13, color: '#5A7FA8', marginTop: 3 },
  roleBadge: { marginTop: 10, backgroundColor: 'rgba(0,171,228,0.12)', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(0,171,228,0.25)' },
  roleText: { fontSize: 13, fontWeight: '700', color: '#00ABE4' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 16, padding: 14, alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statVal: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  statLabel: { fontSize: 11, color: '#5A7FA8', fontWeight: '600', marginTop: 2 },
  section: { paddingHorizontal: 20, paddingTop: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  toggleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, elevation: 4, boxShadow: '0px 3px 10px rgba(3, 4, 94, 0.06)' },
  toggleLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  toggleIcon: { fontSize: 24 },
  toggleTitle: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  toggleDesc: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden', elevation: 6, boxShadow: '0px 4px 14px rgba(3, 4, 94, 0.07)' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#E9F1FA' },
  menuIconWrap: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,171,228,0.1)', alignItems: 'center', justifyContent: 'center' },
  menuIcon: { fontSize: 20 },
  menuText: { flex: 1 },
  menuLabel: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  menuDesc: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  menuArrow: { fontSize: 22, color: '#00ABE4', fontWeight: '700' },
  logoutBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 1.5, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.05)' },
  logoutText: { color: '#ef4444', fontSize: 15, fontWeight: '700' },
});
