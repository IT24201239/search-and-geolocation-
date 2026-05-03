import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, TextInput, Modal, Dimensions,
  ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <TouchableOpacity key={s} onPress={() => onChange(s)}>
          <Text style={{ fontSize: 28, color: s <= value ? '#f59e0b' : '#CAE3F7' }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function ReviewsScreen() {
  const router = useRouter();
  const [reviews, setReviews] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [locModalVisible, setLocModalVisible] = useState(false);

  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [revRes, locRes] = await Promise.all([
        fetch(`${API}/api/reviews`),
        fetch(`${API}/api/location`)
      ]);
      
      if (revRes.ok) {
        const rData = await revRes.json();
        setReviews(rData);
      }
      if (locRes.ok) {
        const lData = await locRes.json();
        setLocations(lData);
      }
    } catch (e) {
      console.log('Error fetching data', e);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async () => {
    if (!selectedLocation || !newText) {
      Alert.alert('Error', 'Please select a place and write a review.');
      return;
    }
    
    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'You must be logged in to post a review.');
        setSubmitting(false);
        return;
      }

      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          locationId: selectedLocation._id,
          rating: newRating,
          comment: newText
        })
      });

      if (res.ok) {
        const newRev = await res.json();
        setReviews([newRev, ...reviews]);
        setModalVisible(false);
        setSelectedLocation(null);
        setNewText('');
        setNewRating(5);
      } else {
        const err = await res.json();
        Alert.alert('Error', err.message || 'Failed to submit review');
      }
    } catch (e) {
      Alert.alert('Error', 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blob} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerTitle}>All Reviews</Text>
              <Text style={styles.headerSub}>{reviews.length} reviews total</Text>
            </View>
            <TouchableOpacity style={styles.addReviewBtn} onPress={() => setModalVisible(true)} activeOpacity={0.85}>
              <Text style={styles.addReviewText}>+ Write</Text>
            </TouchableOpacity>
          </View>

          {/* Summary */}
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryVal}>{avgRating}</Text>
              <Text style={styles.summaryLabel}>Avg Rating</Text>
              <Text style={styles.summaryStars}>{'⭐'.repeat(Math.round(parseFloat(avgRating)))}</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryVal}>{reviews.length}</Text>
              <Text style={styles.summaryLabel}>Total</Text>
              <Text style={styles.summaryStars}>✍️</Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryVal}>{reviews.filter((r) => r.rating === 5).length}</Text>
              <Text style={styles.summaryLabel}>5-Star</Text>
              <Text style={styles.summaryStars}>🏆</Text>
            </View>
          </View>
        </View>

        {/* Reviews List */}
        <View style={styles.listSection}>
          {loading ? (
            <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 40 }} />
          ) : reviews.length === 0 ? (
            <Text style={{ textAlign: 'center', color: '#8AABCC', marginTop: 40 }}>No reviews yet. Be the first!</Text>
          ) : (
            reviews.map((rev) => (
              <View key={rev._id || Math.random().toString()} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={[styles.reviewEmoji]}>
                    <Text style={styles.reviewEmojiText}>💬</Text>
                  </View>
                  <View style={styles.reviewMeta}>
                    <Text style={styles.reviewPlace}>{rev.locationId?.name || 'Unknown Location'}</Text>
                    <Text style={styles.reviewLocation}>👤 {rev.userId?.name || 'Anonymous User'}</Text>
                    <Text style={styles.reviewDate}>{new Date(rev.createdAt).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.reviewRatingBadge}>
                    <Text style={styles.reviewRatingText}>⭐ {rev.rating}</Text>
                  </View>
                </View>
                <Text style={styles.reviewText}>&quot;{rev.comment}&quot;</Text>
                <View style={styles.reviewStars}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Text key={s} style={{ fontSize: 14, color: s <= rev.rating ? '#f59e0b' : '#E9F1FA' }}>★</Text>
                  ))}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Write Review Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>✍️ Write a Review</Text>

            <Text style={styles.modalLabel}>SELECT PLACE</Text>
            <TouchableOpacity 
              style={styles.modalInput} 
              onPress={() => setLocModalVisible(true)}
            >
              <Text style={[styles.modalInputText, !selectedLocation && { color: '#8AABCC' }]}>
                {selectedLocation ? selectedLocation.name : 'Tap to select a place...'}
              </Text>
            </TouchableOpacity>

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
              <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.7 }]} onPress={submitReview} activeOpacity={0.85} disabled={submitting}>
                <Text style={styles.submitBtnText}>{submitting ? 'Submitting...' : 'Submit'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Location Selection Modal */}
      <Modal visible={locModalVisible} transparent animationType="fade">
        <View style={styles.locModalOverlay}>
          <View style={styles.locModalCard}>
            <Text style={styles.modalTitle}>Select a Location</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {locations.map((loc) => (
                <TouchableOpacity 
                  key={loc._id} 
                  style={styles.locSelectItem}
                  onPress={() => {
                    setSelectedLocation(loc);
                    setLocModalVisible(false);
                  }}
                >
                  <Text style={styles.locSelectName}>{loc.name}</Text>
                  <Text style={styles.locSelectCategory}>{loc.category || 'Place'}</Text>
                </TouchableOpacity>
              ))}
              {locations.length === 0 && (
                <Text style={{ textAlign: 'center', padding: 20, color: '#8AABCC' }}>No locations found.</Text>
              )}
            </ScrollView>
            <TouchableOpacity style={[styles.cancelBtn, { marginTop: 16 }]} onPress={() => setLocModalVisible(false)}>
              <Text style={styles.cancelBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 24, paddingHorizontal: 22,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden',
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 8,
  },
  blob: { position: 'absolute', top: -50, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.09 },
  backBtn: { marginBottom: 14 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 13, color: '#5A7FA8', marginTop: 3 },
  addReviewBtn: { backgroundColor: '#00ABE4', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 9, shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
  addReviewText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: 12 },
  summaryCard: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 16, padding: 14, alignItems: 'center' },
  summaryVal: { fontSize: 22, fontWeight: '800', color: '#03045E', marginBottom: 2 },
  summaryLabel: { fontSize: 11, color: '#5A7FA8', fontWeight: '600' },
  summaryStars: { fontSize: 12, marginTop: 4 },
  listSection: { padding: 20, gap: 14, paddingBottom: 40 },
  reviewCard: {
    backgroundColor: '#FFFFFF', borderRadius: 22, padding: 18,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 14, elevation: 5,
  },
  reviewTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 14 },
  reviewEmoji: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  reviewEmojiText: { fontSize: 24 },
  reviewMeta: { flex: 1 },
  reviewPlace: { fontSize: 15, fontWeight: '800', color: '#03045E' },
  reviewLocation: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  reviewDate: { fontSize: 11, color: '#8AABCC', marginTop: 3 },
  reviewRatingBadge: { backgroundColor: '#03045E', borderRadius: 50, paddingHorizontal: 10, paddingVertical: 5 },
  reviewRatingText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  reviewText: { fontSize: 14, color: '#5A7FA8', lineHeight: 21, fontStyle: 'italic', marginBottom: 12, paddingLeft: 4, borderLeftWidth: 3, borderLeftColor: '#00ABE4' },
  reviewStars: { flexDirection: 'row', gap: 3 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(3,4,94,0.4)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 28, paddingBottom: 40,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 20, textAlign: 'center' },
  modalLabel: { fontSize: 11, fontWeight: '700', color: '#00ABE4', letterSpacing: 1, marginBottom: 8 },
  modalInput: { backgroundColor: '#E9F1FA', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 16, borderWidth: 1.5, borderColor: 'transparent', justifyContent: 'center' },
  modalInputText: { fontSize: 15, color: '#03045E', paddingVertical: 11 },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', borderWidth: 1.5, borderColor: '#CAE3F7' },
  cancelBtnText: { color: '#5A7FA8', fontSize: 15, fontWeight: '700' },
  submitBtn: { flex: 1, borderRadius: 14, paddingVertical: 15, alignItems: 'center', backgroundColor: '#00ABE4', shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 7 },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  locModalOverlay: { flex: 1, backgroundColor: 'rgba(3,4,94,0.4)', justifyContent: 'center', padding: 20 },
  locModalCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, shadowColor: '#03045E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10 },
  locSelectItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#E9F1FA' },
  locSelectName: { fontSize: 16, fontWeight: '700', color: '#03045E' },
  locSelectCategory: { fontSize: 12, color: '#8AABCC', marginTop: 2 }
});

