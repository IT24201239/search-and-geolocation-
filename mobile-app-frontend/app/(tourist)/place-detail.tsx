import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, Dimensions, ActivityIndicator, Modal, TextInput, Alert, Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');
function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <TouchableOpacity key={s} onPress={() => onChange(s)}>
          <Text style={{ fontSize: 32, color: s <= value ? '#f59e0b' : '#CAE3F7' }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const EMOJIS = ['🗼', '🌆', '🌃', '🥐'];
const BG_COLORS = ['#ADE8F4', '#90E0EF', '#48CAE4', '#00ABE4'];

export default function PlaceDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  const [place, setPlace]         = useState<any>(null);
  const [reviews, setReviews]     = useState<any[]>([]);
  const [summary, setSummary]     = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [modalVisible, setModalVisible] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [locRes, revRes, sumRes] = await Promise.all([
        fetch(`${API}/api/location/${id}`),
        fetch(`${API}/api/reviews?locationId=${id}`),
        fetch(`${API}/api/reviews/summary?locationId=${id}`)
      ]);
      if (locRes.ok) setPlace(await locRes.json());
      if (revRes.ok) setReviews(await revRes.json());
      if (sumRes.ok) setSummary(await sumRes.json());
    } catch (e) {
      console.log('Error fetching place details', e);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async () => {
    if (!newText.trim()) {
      Alert.alert('Error', 'Please write a review.');
      return;
    }
    
    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        alert('You must be logged in to review.');
        setSubmitting(false);
        return;
      }

      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ locationId: String(id), rating: newRating, comment: newText })
      });

      const data = await res.json();
      if (res.ok) {
        setReviews([data, ...reviews]);
        setModalVisible(false);
        setNewText('');
        setNewRating(5);
        alert('Review submitted successfully!');
      } else {
        alert(data.message || 'Failed to submit review');
      }
    } catch (e) {
      alert('Network error. Check backend server.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  if (!place) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 18, color: '#03045E' }}>Place not found.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}>
          <Text style={styles.primaryBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : (place.rating || '4.5');

  const filteredReviews = selectedFilter === 'All' 
    ? reviews 
    : reviews.filter(r => r.rating === parseInt(selectedFilter));

  const filters = ['All', '5', '4', '3', '2', '1'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#00ABE4" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero Image Area */}
        <View style={styles.heroArea}>
          <View style={styles.heroGradient} />
          <Text style={styles.heroEmoji}>📍</Text>

          <TouchableOpacity style={styles.backCircle} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}>
            <Text style={styles.backCircleText}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.favoriteCircle}>
            <Text style={styles.favoriteText}>♡</Text>
          </TouchableOpacity>

          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{place.category || 'Place'}</Text>
          </View>
        </View>

        {/* Content Card */}
        <View style={styles.contentCard}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.placeName}>{place.name}</Text>
              <Text style={styles.placeLocation}>📍 {place.address || 'Unknown Location'}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingVal}>{avgRating}</Text>
            </View>
          </View>

          <Text style={styles.reviewCount}>{reviews.length} reviews</Text>

          <View style={styles.quickInfoRow}>
            {[
              { icon: '🕐', label: 'Hours', val: '9 AM - 6 PM' },
              { icon: '🎟️', label: 'Entry', val: 'Free' },
              { icon: '🌤️', label: 'Best Time', val: 'Morning' },
            ].map((info) => (
              <View key={info.label} style={styles.infoChip}>
                <Text style={styles.infoChipIcon}>{info.icon}</Text>
                <Text style={styles.infoChipLabel}>{info.label}</Text>
                <Text style={styles.infoChipVal}>{info.val}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this Place</Text>
            <Text style={styles.description}>{place.description || 'No description available.'}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryRow}>
              {EMOJIS.map((em, i) => (
                <View key={i} style={[styles.galleryThumb, { backgroundColor: BG_COLORS[i] }]}>
                  <Text style={styles.galleryEmoji}>{em}</Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* Reviews Section */}
          <View style={styles.section}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Text style={{ color: '#00ABE4', fontWeight: '700' }}>+ Add Review</Text>
              </TouchableOpacity>
            </View>

            {/* Rating Summary Bar */}
            {summary && summary.total > 0 && (
              <View style={styles.summaryCard}>
                <View style={styles.summaryLeft}>
                  <Text style={styles.summaryAvg}>{summary.average}</Text>
                  <Text style={styles.summaryStars}>
                    {'★'.repeat(Math.round(summary.average))}{'☆'.repeat(5 - Math.round(summary.average))}
                  </Text>
                  <Text style={styles.summaryTotal}>{summary.total} reviews</Text>
                </View>
                <View style={styles.summaryRight}>
                  {[5,4,3,2,1].map(n => (
                    <View key={n} style={styles.distRow}>
                      <Text style={styles.distLabel}>{n}★</Text>
                      <View style={styles.distBarBg}>
                        <View style={[styles.distBarFill, {
                          width: summary.total > 0 ? `${((summary.distribution[n] || 0) / summary.total) * 100}%` : '0%'
                        }]} />
                      </View>
                      <Text style={styles.distCount}>{summary.distribution[n] || 0}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Filter Pills */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 14 }}>
              {['All','5','4','3','2','1'].map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterPill, selectedFilter === f && styles.filterPillActive]}
                  onPress={() => setSelectedFilter(f)}
                >
                  <Text style={[styles.filterText, selectedFilter === f && styles.filterTextActive]}>
                    {f === 'All' ? `All (${reviews.length})` : `${f}★ (${summary?.distribution?.[parseInt(f)] || 0})`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {filteredReviews.length === 0 ? (
              <View style={styles.emptyReviews}>
                <Text style={styles.emptyReviewsText}>No reviews match this filter.</Text>
              </View>
            ) : (
              filteredReviews.map((rev) => (
                <View key={rev._id} style={styles.reviewItem}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={styles.reviewUser}>{rev.userId?.name || 'User'}</Text>
                    <Text style={styles.reviewDate}>{new Date(rev.createdAt).toLocaleDateString()}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                    {[1,2,3,4,5].map(s => <Text key={s} style={{ fontSize: 12, color: s <= rev.rating ? '#f59e0b' : '#E9F1FA' }}>★</Text>)}
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                </View>
              ))
            )}
          </View>

          <View style={[styles.section, { paddingBottom: 30 }]}>
            <TouchableOpacity
              style={styles.bookBtn}
              activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/(tourist)/create-booking' } as any)}
            >
              <Text style={styles.bookBtnText}>📅  Book a Service Here</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.85}>
              <Text style={styles.primaryBtnText}>🗺️  Get Directions</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>✍️ Review {place?.name}</Text>
            <Text style={styles.modalLabel}>YOUR RATING</Text>
            <StarPicker value={newRating} onChange={setNewRating} />
            <Text style={[styles.modalLabel, { marginTop: 16 }]}>YOUR REVIEW</Text>
            <View style={[styles.modalInput, { height: 100 }]}>
              <TextInput
                style={[styles.modalInputText, { textAlignVertical: 'top' }]}
                placeholder="Share your experience..."
                placeholderTextColor="#8AABCC"
                value={newText}
                onChangeText={setNewText}
                multiline
              />
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} disabled={submitting}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={submitReview} disabled={submitting}>
                <Text style={styles.submitBtnText}>{submitting ? 'Submitting...' : 'Submit'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  heroArea: {
    height: 280, backgroundColor: '#00ABE4',
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', position: 'relative',
  },
  heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: 'rgba(3,4,94,0.15)' },
  heroEmoji: { fontSize: 90 },
  backCircle: {
    position: 'absolute', top: 52, left: 20, width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center',
  },
  backCircleText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  favoriteCircle: {
    position: 'absolute', top: 52, right: 20, width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center',
  },
  favoriteText: { color: '#FFFFFF', fontSize: 20 },
  heroBadge: {
    position: 'absolute', bottom: 18, left: 20, backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 50, paddingHorizontal: 14, paddingVertical: 5,
  },
  heroBadgeText: { color: '#00ABE4', fontSize: 12, fontWeight: '800' },
  contentCard: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    marginTop: -24, paddingTop: 28, paddingHorizontal: 22, flex: 1,
    elevation: 8, boxShadow: '0px -4px 16px rgba(3, 4, 94, 0.06)',
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  placeName: { fontSize: 24, fontWeight: '800', color: '#03045E', lineHeight: 30 },
  placeLocation: { fontSize: 13, color: '#5A7FA8', marginTop: 4 },
  ratingBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#03045E',
    borderRadius: 50, paddingHorizontal: 12, paddingVertical: 6,
  },
  ratingStar: { fontSize: 13 },
  ratingVal: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  reviewCount: { fontSize: 13, color: '#8AABCC', marginBottom: 20, fontWeight: '500' },
  quickInfoRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  infoChip: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 14, padding: 12, alignItems: 'center', gap: 3 },
  infoChipIcon: { fontSize: 18 },
  infoChipLabel: { fontSize: 10, color: '#8AABCC', fontWeight: '600', textTransform: 'uppercase' },
  infoChipVal: { fontSize: 11, color: '#03045E', fontWeight: '700', textAlign: 'center' },
  section: { paddingTop: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  description: { fontSize: 14, color: '#5A7FA8', lineHeight: 22 },
  galleryRow: { flexDirection: 'row', gap: 12, paddingBottom: 4 },
  galleryThumb: { width: 110, height: 90, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  galleryEmoji: { fontSize: 36 },
  primaryBtn: {
    backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 16,
    alignItems: 'center', marginBottom: 12, marginTop: 12,
    elevation: 8, boxShadow: '0px 6px 14px rgba(0, 171, 228, 0.35)',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  filterPill:        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 50, backgroundColor: '#F0F5FA', borderWidth: 1, borderColor: '#E1E9F0' },
  filterPillActive:  { backgroundColor: '#00ABE4', borderColor: '#00ABE4' },
  filterText:        { fontSize: 12, fontWeight: '600', color: '#5A7FA8' },
  filterTextActive:  { color: '#FFFFFF' },
  summaryCard:       { flexDirection: 'row', backgroundColor: '#F9FBFD', borderRadius: 18, padding: 16, marginBottom: 14, gap: 14, alignItems: 'center', borderWidth: 1, borderColor: '#E9F1FA' },
  summaryLeft:       { alignItems: 'center', minWidth: 72 },
  summaryAvg:        { fontSize: 40, fontWeight: '800', color: '#03045E' },
  summaryStars:      { fontSize: 14, color: '#f59e0b', letterSpacing: 2, marginBottom: 2 },
  summaryTotal:      { fontSize: 10, color: '#8AABCC', fontWeight: '600' },
  summaryRight:      { flex: 1, gap: 5 },
  distRow:           { flexDirection: 'row', alignItems: 'center', gap: 6 },
  distLabel:         { fontSize: 11, fontWeight: '700', color: '#5A7FA8', width: 22 },
  distBarBg:         { flex: 1, height: 7, backgroundColor: '#E9F1FA', borderRadius: 4, overflow: 'hidden' },
  distBarFill:       { height: '100%', backgroundColor: '#f59e0b', borderRadius: 4 },
  distCount:         { fontSize: 10, color: '#8AABCC', width: 18, textAlign: 'right' },
  bookBtn:           { backgroundColor: '#03045E', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginBottom: 10, marginTop: 12, elevation: 6 },
  bookBtnText:       { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  reviewItem: { backgroundColor: '#F9FBFD', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E9F1FA' },
  reviewUser: { fontWeight: '700', color: '#03045E' },
  reviewDate: { fontSize: 11, color: '#8AABCC' },
  reviewComment: { fontSize: 13, color: '#5A7FA8', marginTop: 4 },
  emptyReviews: { paddingVertical: 20, alignItems: 'center' },
  emptyReviewsText: { color: '#8AABCC', fontStyle: 'italic', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(3,4,94,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 28, paddingBottom: 40, elevation: 20, boxShadow: '0px -6px 20px rgba(3, 4, 94, 0.12)',
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 20, textAlign: 'center' },
  modalLabel: { fontSize: 11, fontWeight: '700', color: '#00ABE4', letterSpacing: 1, marginBottom: 8 },
  modalInput: { backgroundColor: '#E9F1FA', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 16, borderWidth: 1.5, borderColor: 'transparent', justifyContent: 'center' },
  modalInputText: { fontSize: 15, color: '#03045E', paddingVertical: 11 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', borderWidth: 1.5, borderColor: '#CAE3F7' },
  cancelBtnText: { color: '#5A7FA8', fontSize: 15, fontWeight: '700' },
  submitBtn: { flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', backgroundColor: '#00ABE4', elevation: 7, boxShadow: '0px 5px 12px rgba(0, 171, 228, 0.35)' },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
