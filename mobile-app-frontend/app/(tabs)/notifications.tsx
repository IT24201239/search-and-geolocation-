import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Dimensions, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');

const TYPE_COLORS: Record<string, string> = {
  booking: 'rgba(34,197,94,0.12)',
  review: 'rgba(245,158,11,0.12)',
  system: 'rgba(168,85,247,0.12)',
  location: 'rgba(0,171,228,0.12)',
};

const TYPE_ICONS: Record<string, string> = {
  booking: '📅',
  review: '⭐',
  system: '🎉',
  location: '📍',
};

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${API}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifs(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const markAllRead = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch(`${API}/api/notifications/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (err) { console.error(err); }
  };

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color="#00ABE4" /></View>
      ) : (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.blob} />
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>Notifications</Text>
                {unreadCount > 0 && (
                  <Text style={styles.headerSub}>{unreadCount} unread alerts</Text>
                )}
              </View>
              {unreadCount > 0 && (
                <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
                  <Text style={styles.markAllText}>Mark all read</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Unread badge */}
            {unreadCount > 0 && (
              <View style={styles.unreadBanner}>
                <Text style={styles.unreadBannerText}>🔵  {unreadCount} new notification{unreadCount > 1 ? 's' : ''}</Text>
              </View>
            )}
          </View>

          {/* Notifications */}
          <View style={styles.listSection}>
            {notifs.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔕</Text>
                <Text style={styles.emptyTitle}>All caught up!</Text>
                <Text style={styles.emptyDesc}>No notifications right now.</Text>
              </View>
            ) : (
              notifs.map((n) => (
                <View key={n._id} style={[styles.notifCard, !n.read && styles.notifCardUnread]}>
                  {!n.read && <View style={styles.unreadDot} />}
                  <View style={[styles.notifIconWrap, { backgroundColor: TYPE_COLORS[n.type] || 'rgba(0,171,228,0.12)' }]}>
                    <Text style={styles.notifIcon}>{TYPE_ICONS[n.type] || '🔔'}</Text>
                  </View>
                  <View style={styles.notifContent}>
                    <View style={styles.notifTopRow}>
                      <Text style={styles.notifTitle} numberOfLines={1}>{n.title}</Text>
                      <Text style={styles.notifTime}>{new Date(n.createdAt).toLocaleDateString()}</Text>
                    </View>
                    <Text style={styles.notifBody} numberOfLines={3}>{n.message}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 24, paddingHorizontal: 22,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden', marginBottom: 4,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 8,
  },
  blob: { position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: '#00ABE4', opacity: 0.09 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 13, color: '#5A7FA8', marginTop: 2 },
  markAllBtn: { backgroundColor: 'rgba(0,171,228,0.12)', borderRadius: 50, paddingHorizontal: 14, paddingVertical: 7 },
  markAllText: { color: '#00ABE4', fontSize: 13, fontWeight: '700' },
  unreadBanner: { backgroundColor: 'rgba(0,171,228,0.1)', borderRadius: 12, padding: 11, borderWidth: 1, borderColor: 'rgba(0,171,228,0.2)' },
  unreadBannerText: { color: '#03045E', fontSize: 13, fontWeight: '600' },
  listSection: { padding: 20, gap: 12, paddingBottom: 40 },
  notifCard: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFFFFF',
    borderRadius: 20, padding: 14, gap: 12, position: 'relative',
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 4,
  },
  notifCardUnread: { borderWidth: 1.5, borderColor: 'rgba(0,171,228,0.25)', backgroundColor: '#FAFEFF' },
  unreadDot: { position: 'absolute', top: 14, left: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: '#00ABE4' },
  notifIconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 },
  notifIcon: { fontSize: 22 },
  notifContent: { flex: 1 },
  notifTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: '#03045E', flex: 1, marginRight: 8 },
  notifTime: { fontSize: 11, color: '#8AABCC', fontWeight: '500', flexShrink: 0 },
  notifBody: { fontSize: 13, color: '#5A7FA8', lineHeight: 18 },
  dismissBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  dismissText: { color: '#8AABCC', fontSize: 12, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: '#5A7FA8', textAlign: 'center' },
});
