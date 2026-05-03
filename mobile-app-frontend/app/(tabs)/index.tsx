import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions, StatusBar, RefreshControl, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');

const CATEGORIES = ['All', 'Landmark', 'Nature', 'Scenic', 'Culture'];
const CATEGORY_ICONS: Record<string, string> = { All: '🌐', Landmark: '🏛️', Nature: '🌿', Scenic: '🌅', Culture: '🏯' };

export default function HomeScreen() {
  const router = useRouter();
  const [locations, setLocations] = useState([]);
  const [selectedCat, setSelectedCat] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [stats, setStats] = useState({ places: '0', vendors: '0', rating: '0.0' });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(headerSlide, { toValue: 0, tension: 55, friction: 9, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
    fetchData();
    loadRole();
  }, []);

  const loadRole = async () => {
    const r = await AsyncStorage.getItem('userRole');
    setRole(r);
  };

  const fetchData = async () => {
    try {
      const [locRes, statRes] = await Promise.all([
        fetch(`${API}/api/location`),
        fetch(`${API}/api/location/stats/general`)
      ]);

      if (locRes.ok) { 
        const d = await locRes.json(); 
        setLocations(d); 
      }
      if (statRes.ok) {
        const s = await statRes.json();
        setStats({
          places: String(s.places) + '+',
          vendors: String(s.vendors) + '+',
          rating: String(s.rating)
        });
      }
    } catch (_e) {}
  };

  const onRefresh = async () => { 
    setRefreshing(true); 
    await fetchData(); 
    setRefreshing(false); 
  };

  const filtered = selectedCat === 'All' ? locations : locations.filter((l: any) => l.category === selectedCat);

  const ACTIONS = [
    { icon: '🗺️', label: 'Explore Nearby', onPress: () => router.push('/(tabs)/explore') },
    { icon: '🏪', label: 'Find Vendors', onPress: () => router.push('/(tabs)/explore') },
    { icon: '💬', label: 'App Feedback', onPress: () => router.push('/(tourist)/feedback') },
  ];

  if (role === 'admin') {
    ACTIONS.push({ icon: '⚙️', label: 'Admin Panel', onPress: () => router.push('/(admin)/dashboard') });
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00ABE4" />}>
        {/* Hero Header */}
        <Animated.View style={[styles.heroHeader, { opacity: fadeAnim, transform: [{ translateY: headerSlide }] }]}>
          <View style={styles.heroBlob} />
          <View style={styles.heroBlob2} />

          <View style={styles.topBar}>
            <View>
              <Text style={styles.greeting}>Good Day 👋</Text>
              <Text style={styles.heroTitle}>Discover Places</Text>
            </View>
            <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.profileInitial}>{role === 'admin' ? 'A' : 'W'}</Text>
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { icon: '📍', count: stats.places, label: 'Places' },
              { icon: '🏪', count: stats.vendors, label: 'Vendors' },
              { icon: '⭐', count: stats.rating, label: 'Rating' },
            ].map((s) => (
              <View key={s.label} style={styles.statCard}>
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text style={styles.statCount}>{s.count}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {ACTIONS.map((a) => (
              <TouchableOpacity key={a.label} style={styles.actionCard} onPress={a.onPress} activeOpacity={0.8}>
                <View style={styles.actionIconWrap}><Text style={styles.actionIcon}>{a.icon}</Text></View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catsRow}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, selectedCat === cat && styles.catPillActive]}
                onPress={() => setSelectedCat(cat)}
                activeOpacity={0.8}
              >
                <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[styles.catText, selectedCat === cat && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Locations */}
        <View style={[styles.section, { paddingBottom: 30 }]}>
          <Text style={styles.sectionTitle}>Popular Destinations</Text>
          {filtered.map((loc: any, i: number) => (
            <Animated.View key={loc._id} style={{ opacity: fadeAnim }}>
              <TouchableOpacity
                style={styles.locCard}
                activeOpacity={0.85}
                onPress={() => router.push({ pathname: '/(tourist)/place-detail', params: { id: loc._id } })}
              >
                <View style={[styles.locImagePlaceholder, { backgroundColor: ['#ADE8F4', '#90E0EF', '#CAF0F8', '#E9F1FA'][i % 4] }]}>
                  <Text style={styles.locEmoji}>{['🗼', '🌾', '🌊', '⛩️'][i % 4]}</Text>
                  <View style={styles.locBadge}><Text style={styles.locBadgeText}>{loc.category || 'Place'}</Text></View>
                </View>
                <View style={styles.locInfo}>
                  <Text style={styles.locName}>{loc.name}</Text>
                  <Text style={styles.locDesc} numberOfLines={2}>{loc.description}</Text>
                  <View style={styles.locFooter}>
                    <Text style={styles.locRating}>{'⭐'} {loc.rating || '4.7'}</Text>
                    <TouchableOpacity style={styles.locBtn}>
                      <Text style={styles.locBtnText}>Explore →</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  heroHeader: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 28,
    paddingHorizontal: 22, borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    marginBottom: 4, overflow: 'hidden',
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 8,
    boxShadow: '0px 6px 20px rgba(3, 4, 94, 0.08)',
  },
  heroBlob: { position: 'absolute', top: -60, right: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: '#00ABE4', opacity: 0.08 },
  heroBlob2: { position: 'absolute', bottom: -50, left: -30, width: 150, height: 150, borderRadius: 75, backgroundColor: '#00ABE4', opacity: 0.06 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  greeting: { fontSize: 14, color: '#5A7FA8', fontWeight: '500' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#03045E', marginTop: 2 },
  profileBtn: { 
    width: 46, height: 46, borderRadius: 23, backgroundColor: '#00ABE4', 
    alignItems: 'center', justifyContent: 'center', elevation: 5,
    boxShadow: '0px 4px 8px rgba(0, 171, 228, 0.3)',
  },
  profileInitial: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 16, padding: 14, alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statCount: { fontSize: 18, fontWeight: '800', color: '#03045E' },
  statLabel: { fontSize: 11, color: '#5A7FA8', fontWeight: '600', marginTop: 2 },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#03045E', marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: { 
    width: (width - 52) / 2, backgroundColor: '#FFFFFF', borderRadius: 20, 
    padding: 18, alignItems: 'center', elevation: 4,
    boxShadow: '0px 4px 12px rgba(3, 4, 94, 0.07)',
  },
  actionIconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  actionIcon: { fontSize: 24 },
  actionLabel: { fontSize: 13, fontWeight: '700', color: '#03045E', textAlign: 'center' },
  catsRow: { flexDirection: 'row', gap: 10, paddingBottom: 4 },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 50, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#CAE3F7' },
  catPillActive: { backgroundColor: '#00ABE4', borderColor: '#00ABE4' },
  catIcon: { fontSize: 14 },
  catText: { fontSize: 13, fontWeight: '600', color: '#5A7FA8' },
  catTextActive: { color: '#FFFFFF' },
  locCard: { 
    backgroundColor: '#FFFFFF', borderRadius: 22, marginBottom: 16, 
    overflow: 'hidden', elevation: 6,
    boxShadow: '0px 4px 14px rgba(3, 4, 94, 0.08)',
  },
  locImagePlaceholder: { height: 150, alignItems: 'center', justifyContent: 'center' },
  locEmoji: { fontSize: 56 },
  locBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(0,171,228,0.9)', borderRadius: 50, paddingHorizontal: 12, paddingVertical: 4 },
  locBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  locInfo: { padding: 16 },
  locName: { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 5 },
  locDesc: { fontSize: 13, color: '#5A7FA8', lineHeight: 19, marginBottom: 12 },
  locFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locRating: { fontSize: 13, fontWeight: '600', color: '#03045E' },
  locBtn: { backgroundColor: '#00ABE4', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 7 },
  locBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
