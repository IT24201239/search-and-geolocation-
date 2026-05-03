import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const STARS = [0, 5, 4, 3, 2, 1]; // 0 = All

export default function AdminReviewsScreen() {
  const router = useRouter();
  const [reviews, setReviews]     = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [starFilter, setStarFilter] = useState(0);

  const fetchReviews = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const params = new URLSearchParams({ includeHidden: 'true' });
      if (starFilter > 0) params.append('rating', String(starFilter));
      const res = await fetch(`${API}/api/reviews?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setReviews(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useFocusEffect(useCallback(() => { fetchReviews(); }, [starFilter]));

  const toggleHide = async (review: any) => {
    const action = review.hidden ? 'unhide' : 'hide';
    Alert.alert(`${action.charAt(0).toUpperCase() + action.slice(1)} Review`, `${action} this review?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: action.charAt(0).toUpperCase() + action.slice(1), onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        await fetch(`${API}/api/reviews/${review._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ hidden: !review.hidden })
        });
        fetchReviews();
      }}
    ]);
  };

  const deleteReview = async (id: string) => {
    Alert.alert('Delete Review', 'Permanently delete this review?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        await fetch(`${API}/api/reviews/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchReviews();
      }}
    ]);
  };

  const renderStars = (rating: number) => '★'.repeat(rating) + '☆'.repeat(5 - rating);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Reviews</Text>
      </View>

      {/* Star filter */}
      <View style={styles.filterRow}>
        {STARS.map(s => (
          <TouchableOpacity
            key={s}
            style={[styles.starChip, starFilter === s && styles.starChipActive]}
            onPress={() => { setStarFilter(s); setLoading(true); }}
          >
            <Text style={[styles.starChipText, starFilter === s && styles.starChipTextActive]}>
              {s === 0 ? 'All' : `${s}★`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReviews(); }} />}
          ListEmptyComponent={<Text style={styles.emptyText}>No reviews found.</Text>}
          renderItem={({ item }) => (
            <View style={[styles.card, item.hidden && styles.cardHidden]}>
              {item.hidden && (
                <View style={styles.hiddenBadge}>
                  <Text style={styles.hiddenBadgeText}>🚫 Hidden</Text>
                </View>
              )}
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{(item.userId?.name || '?')[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>{item.userId?.name || 'Unknown'}</Text>
                  <Text style={styles.stars}>{renderStars(item.rating)}</Text>
                </View>
                <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
              {item.title ? <Text style={styles.reviewTitle}>{item.title}</Text> : null}
              {item.comment ? <Text style={styles.comment}>{item.comment}</Text> : null}
              <Text style={styles.target}>
                {item.locationId?.name ? `📍 ${item.locationId.name}` : ''}
                {item.vendorId?.name   ? `🏪 ${item.vendorId.businessName || item.vendorId.name}` : ''}
              </Text>
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.actionBtn, item.hidden ? styles.unhideBtn : styles.hideBtn]} onPress={() => toggleHide(item)}>
                  <Text style={[styles.actionBtnText, { color: item.hidden ? '#16a34a' : '#d97706' }]}>
                    {item.hidden ? '👁 Show' : '🚫 Hide'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteReview(item._id)}>
                  <Text style={styles.deleteBtnText}>🗑 Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#E9F1FA' },
  header:           { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 14 },
  backText:         { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:      { fontSize: 20, fontWeight: '800', color: '#03045E', flex: 1 },
  filterRow:        { backgroundColor: '#FFF', flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 14, paddingTop: 4, gap: 8, flexWrap: 'wrap' },
  starChip:         { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#E9F1FA' },
  starChipActive:   { backgroundColor: '#00ABE4' },
  starChipText:     { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  starChipTextActive:{ color: '#FFF' },
  list:             { padding: 16 },
  card:             { backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 12, elevation: 3 },
  cardHidden:       { opacity: 0.65, borderWidth: 1, borderColor: '#fca5a5' },
  hiddenBadge:      { backgroundColor: '#fee2e2', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 8 },
  hiddenBadgeText:  { fontSize: 10, fontWeight: '800', color: '#ef4444' },
  cardTop:          { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  avatar:           { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  avatarText:       { fontSize: 16, fontWeight: '800', color: '#00ABE4' },
  userName:         { fontSize: 13, fontWeight: '700', color: '#03045E' },
  stars:            { fontSize: 13, color: '#f59e0b', letterSpacing: 1 },
  dateText:         { fontSize: 11, color: '#8AABCC' },
  reviewTitle:      { fontSize: 14, fontWeight: '700', color: '#03045E', marginBottom: 4 },
  comment:          { fontSize: 13, color: '#5A7FA8', lineHeight: 18, marginBottom: 6 },
  target:           { fontSize: 11, color: '#8AABCC', marginBottom: 10 },
  actions:          { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 10 },
  actionBtn:        { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  hideBtn:          { backgroundColor: '#fef3c7' },
  unhideBtn:        { backgroundColor: '#dcfce7' },
  actionBtnText:    { fontSize: 12, fontWeight: '800' },
  deleteBtn:        { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#fee2e2', alignItems: 'center' },
  deleteBtnText:    { fontSize: 12, fontWeight: '800', color: '#ef4444' },
  emptyText:        { textAlign: 'center', marginTop: 60, color: '#5A7FA8', fontSize: 15 },
});
