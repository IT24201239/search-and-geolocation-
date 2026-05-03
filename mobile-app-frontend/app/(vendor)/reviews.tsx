import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const STAR_FILTERS = [0, 5, 4, 3, 2, 1];

export default function VendorReviewsScreen() {
  const router = useRouter();
  const [reviews, setReviews]       = useState<any[]>([]);
  const [summary, setSummary]       = useState<any>(null);
  const [loading, setLoading]       = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [starFilter, setStarFilter] = useState(0);
  const [vendorId, setVendorId]     = useState('');

  const load = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const meRes = await fetch(`${API}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (!meRes.ok) return;
      const me = await meRes.json();
      setVendorId(me._id);

      const params = new URLSearchParams({ vendorId: me._id });
      if (starFilter > 0) params.append('rating', String(starFilter));

      const [revRes, sumRes] = await Promise.all([
        fetch(`${API}/api/reviews?${params}`),
        fetch(`${API}/api/reviews/summary?vendorId=${me._id}`)
      ]);
      if (revRes.ok) setReviews(await revRes.json());
      if (sumRes.ok) setSummary(await sumRes.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { load(); }, [starFilter]));

  const renderStars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

  const DistBar = ({ label, count, total }: any) => (
    <View style={styles.distRow}>
      <Text style={styles.distLabel}>{label}★</Text>
      <View style={styles.distBarBg}>
        <View style={[styles.distBarFill, { width: total > 0 ? `${(count / total) * 100}%` : '0%' }]} />
      </View>
      <Text style={styles.distCount}>{count}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Reviews</Text>
      </View>

      <FlatList
        data={reviews}
        keyExtractor={item => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {/* Summary Card */}
            {summary && (
              <View style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                  <View style={styles.avgWrap}>
                    <Text style={styles.avgNum}>{summary.average}</Text>
                    <Text style={styles.avgStars}>{renderStars(Math.round(summary.average))}</Text>
                    <Text style={styles.avgTotal}>{summary.total} reviews</Text>
                  </View>
                  <View style={styles.distWrap}>
                    {[5,4,3,2,1].map(n => (
                      <DistBar key={n} label={n} count={summary.distribution[n] || 0} total={summary.total} />
                    ))}
                  </View>
                </View>
              </View>
            )}

            {/* Star Filter */}
            <View style={styles.filterRow}>
              {STAR_FILTERS.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, starFilter === s && styles.chipActive]}
                  onPress={() => { setStarFilter(s); setLoading(true); }}
                >
                  <Text style={[styles.chipText, starFilter === s && styles.chipTextActive]}>
                    {s === 0 ? 'All' : `${s}★`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {loading && <ActivityIndicator color="#00ABE4" style={{ marginTop: 40 }} />}
          </>
        }
        ListEmptyComponent={!loading ? <Text style={styles.emptyText}>No reviews found.</Text> : null}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{(item.userId?.name || '?')[0].toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{item.userId?.name || 'Tourist'}</Text>
                <Text style={styles.starsText}>{renderStars(item.rating)}</Text>
              </View>
              <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </View>
            {item.title   && <Text style={styles.reviewTitle}>{item.title}</Text>}
            {item.comment && <Text style={styles.comment}>{item.comment}</Text>}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#E9F1FA' },
  header:       { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 14 },
  backText:     { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:  { fontSize: 20, fontWeight: '800', color: '#03045E' },
  list:         { padding: 16, paddingTop: 8 },
  summaryCard:  { backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 16, elevation: 3 },
  summaryTop:   { flexDirection: 'row', gap: 16, alignItems: 'center' },
  avgWrap:      { alignItems: 'center', minWidth: 80 },
  avgNum:       { fontSize: 42, fontWeight: '800', color: '#03045E' },
  avgStars:     { fontSize: 16, color: '#f59e0b', letterSpacing: 2, marginBottom: 4 },
  avgTotal:     { fontSize: 11, color: '#8AABCC', fontWeight: '600' },
  distWrap:     { flex: 1, gap: 5 },
  distRow:      { flexDirection: 'row', alignItems: 'center', gap: 6 },
  distLabel:    { fontSize: 11, fontWeight: '700', color: '#5A7FA8', width: 16 },
  distBarBg:    { flex: 1, height: 7, backgroundColor: '#E9F1FA', borderRadius: 4, overflow: 'hidden' },
  distBarFill:  { height: '100%', backgroundColor: '#f59e0b', borderRadius: 4 },
  distCount:    { fontSize: 11, color: '#8AABCC', width: 20, textAlign: 'right' },
  filterRow:    { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  chip:         { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#FFF', elevation: 1 },
  chipActive:   { backgroundColor: '#00ABE4' },
  chipText:     { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  chipTextActive:{ color: '#FFF' },
  card:         { backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 10, elevation: 2 },
  cardTop:      { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar:       { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  avatarText:   { fontSize: 16, fontWeight: '800', color: '#00ABE4' },
  userName:     { fontSize: 14, fontWeight: '700', color: '#03045E' },
  starsText:    { fontSize: 14, color: '#f59e0b', letterSpacing: 1 },
  dateText:     { fontSize: 11, color: '#8AABCC' },
  reviewTitle:  { fontSize: 14, fontWeight: '700', color: '#03045E', marginBottom: 4 },
  comment:      { fontSize: 13, color: '#5A7FA8', lineHeight: 20 },
  emptyText:    { textAlign: 'center', marginTop: 60, color: '#5A7FA8', fontSize: 15 },
});
