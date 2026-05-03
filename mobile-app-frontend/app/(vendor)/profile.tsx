import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, StatusBar, Dimensions, ActivityIndicator, Modal, TextInput, Alert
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

// Vendor Profile Screen

export default function VendorProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [vendor, setVendor] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newText, setNewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const targetId = id;

      if (targetId) {
        const [userRes, revRes] = await Promise.all([
          fetch(`${API}/api/users/${targetId}`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API}/api/reviews?vendorId=${targetId}`)
        ]);
        
        if (userRes.ok) {
          const userData = await userRes.json();
          setVendor(userData);
        }
        
        if (revRes.ok) {
          const revData = await revRes.json();
          setReviews(revData);
        }

        // Fetch services
        const servRes = await fetch(`${API}/api/services?vendorId=${targetId}&approvedOnly=true`);
        if (servRes.ok) {
          const servData = await servRes.json();
          setServices(servData);
        }
      } else {
        // "My Profile" logic
        const res = await fetch(`${API}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const userData = await res.json();
          setVendor(userData);
          
          // Also fetch reviews for self
          const revRes = await fetch(`${API}/api/reviews?vendorId=${userData._id}`);
          if (revRes.ok) setReviews(await revRes.json());

          // Also fetch services for self
          const servRes = await fetch(`${API}/api/services?vendorId=${userData._id}`);
          if (servRes.ok) setServices(await servRes.json());
        }
      }
    } catch (e) {
      console.log('Error fetching vendor data', e);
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
      console.log('Submitting vendor review...', { vendorId: id, rating: newRating, comment: newText, hasToken: !!token });
      
      if (!token) {
        alert('You must be logged in to review.');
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
          vendorId: String(id),
          rating: newRating,
          comment: newText
        })
      });

      const data = await res.json();
      console.log('Server response:', data);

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
      console.error('Submission error:', e);
      alert('Network error: Make sure the backend server is running on port 5000');
    } finally {
      setSubmitting(false);
    }
  };

  const submitBooking = async () => {
    if (!selectedService || !bookingDate || !bookingTime) {
      Alert.alert('Error', 'Please select a service, date, and time.');
      return;
    }
    
    setBookingLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        alert('You must be logged in to book.');
        setBookingLoading(false);
        return;
      }

      const res = await fetch(`${API}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          vendorId: id,
          serviceId: selectedService._id,
          date: bookingDate,
          time: bookingTime,
          price: selectedService.price
        })
      });

      if (res.ok) {
        Alert.alert('Success', 'Booking request sent successfully!');
        setBookingModalVisible(false);
        setBookingDate('');
        setBookingTime('');
      } else {
        const data = await res.json();
        Alert.alert('Error', data.message || 'Failed to book service');
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Network error');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  if (!vendor) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 18, color: '#03045E' }}>Vendor not found.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()}>
          <Text style={styles.primaryBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';
  const stars = Math.floor(parseFloat(avgRating));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroBlob} />
          <View style={styles.heroBlob2} />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>{vendor.name?.charAt(0) || 'V'}</Text>
            </View>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓</Text>
            </View>
          </View>

          <Text style={styles.vendorName}>{vendor.name}</Text>
          <Text style={styles.vendorCategory}>Vendor / Guide</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationText}>📍 {vendor.location || 'Local'}</Text>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.stars}>{'⭐'.repeat(stars > 0 ? stars : 5)}</Text>
            <Text style={styles.ratingNum}>{avgRating}</Text>
            <Text style={styles.reviewsText}>({reviews.length} reviews)</Text>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutText}>{vendor.bio || 'No description provided.'}</Text>
            <View style={styles.joinedRow}>
              <Text style={styles.joinedText}>📅 Languages: {vendor.languages?.join(', ') || 'English'}</Text>
            </View>
          </View>
        </View>

        {/* Services */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Services</Text>
          {services.length === 0 ? (
            <Text style={{ color: '#8AABCC', fontStyle: 'italic' }}>No services listed.</Text>
          ) : (
            services.map((s) => (
              <TouchableOpacity 
                key={s._id} 
                style={styles.serviceCard}
                onPress={() => {
                  setSelectedService(s);
                  setBookingModalVisible(true);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.serviceNameSmall}>{s.name}</Text>
                  <Text style={styles.servicePriceSmall}>${s.price}</Text>
                  <Text style={styles.serviceDescSmall} numberOfLines={1}>{s.description}</Text>
                </View>
                <View style={styles.serviceAction}>
                  <Text style={styles.serviceActionText}>Book</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Vendor</Text>
          <View style={styles.contactCard}>
            <View style={styles.contactRow}>
              <Text style={styles.contactIcon}>✉️</Text>
              <Text style={styles.contactVal}>{vendor.email}</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.bookBtn} 
            activeOpacity={0.85}
            onPress={() => {
              if (services.length > 0) {
                setSelectedService(services[0]);
                setBookingModalVisible(true);
              } else {
                Alert.alert('Notice', 'This vendor has no services to book yet.');
              }
            }}
          >
            <Text style={styles.bookBtnText}>📅  Book Now</Text>
          </TouchableOpacity>
        </View>

        {/* Reviews Section */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={styles.sectionTitle}>Reviews ({reviews.length})</Text>
            {id && (
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Text style={{ color: '#00ABE4', fontWeight: '700' }}>+ Add Review</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {reviews.length === 0 ? (
            <Text style={{ color: '#8AABCC', fontStyle: 'italic' }}>No reviews yet. Be the first to review!</Text>
          ) : (
            reviews.map((rev) => (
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
      </ScrollView>

      {/* Write Review Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>✍️ Review {vendor?.name}</Text>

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

      {/* Booking Modal */}
      <Modal visible={bookingModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderTopLeftRadius: 24, borderTopRightRadius: 24 }]}>
            <Text style={styles.modalTitle}>Book {selectedService?.name}</Text>
            
            <View style={styles.priceTag}>
              <Text style={styles.priceTagText}>Total: ${selectedService?.price}</Text>
            </View>

            <Text style={styles.modalLabel}>SELECT DATE</Text>
            <TextInput
              style={styles.modalInputTextSimple}
              placeholder="e.g. May 20, 2026"
              value={bookingDate}
              onChangeText={setBookingDate}
            />

            <Text style={[styles.modalLabel, { marginTop: 15 }]}>SELECT TIME</Text>
            <TextInput
              style={styles.modalInputTextSimple}
              placeholder="e.g. 10:00 AM"
              value={bookingTime}
              onChangeText={setBookingTime}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setBookingModalVisible(false)}
                disabled={bookingLoading}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.submitBtn, bookingLoading && { opacity: 0.7 }]} 
                onPress={submitBooking}
                disabled={bookingLoading}
              >
                <Text style={styles.submitBtnText}>
                  {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                </Text>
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
  // ... existing styles ...
  serviceCard: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', marginBottom: 10,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2
  },
  serviceNameSmall: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  servicePriceSmall: { fontSize: 14, fontWeight: '800', color: '#00ABE4', marginVertical: 2 },
  serviceDescSmall: { fontSize: 12, color: '#8AABCC' },
  serviceAction: { backgroundColor: 'rgba(0,171,228,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  serviceActionText: { color: '#00ABE4', fontSize: 12, fontWeight: '800' },
  modalInputTextSimple: { backgroundColor: '#E9F1FA', borderRadius: 12, padding: 14, color: '#03045E', fontSize: 15 },
  priceTag: { alignSelf: 'center', backgroundColor: '#dcfce7', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, marginBottom: 20 },
  priceTagText: { color: '#16a34a', fontWeight: '800', fontSize: 16 },
  hero: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 30,
    paddingHorizontal: 22, alignItems: 'center', overflow: 'hidden',
    borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 10,
  },
  heroBlob: { position: 'absolute', top: -50, left: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: '#00ABE4', opacity: 0.09 },
  heroBlob2: { position: 'absolute', bottom: -60, right: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: '#00ABE4', opacity: 0.07 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 20 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  avatarWrap: { position: 'relative', marginBottom: 16 },
  avatar: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#00ABE4',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: '#E9F1FA',
    shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
  },
  avatarInitial: { color: '#FFFFFF', fontSize: 38, fontWeight: '800' },
  verifiedBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#22c55e', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#FFFFFF',
  },
  verifiedText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  vendorName: { fontSize: 24, fontWeight: '800', color: '#03045E', marginBottom: 4 },
  vendorCategory: { fontSize: 14, color: '#00ABE4', fontWeight: '700', marginBottom: 8 },
  locationRow: { marginBottom: 14 },
  locationText: { fontSize: 13, color: '#5A7FA8', fontWeight: '500' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stars: { fontSize: 14 },
  ratingNum: { fontSize: 16, fontWeight: '800', color: '#03045E' },
  reviewsText: { fontSize: 13, color: '#5A7FA8' },
  section: { paddingHorizontal: 20, paddingTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  aboutCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  aboutText: { fontSize: 14, color: '#5A7FA8', lineHeight: 22 },
  joinedRow: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E9F1FA' },
  joinedText: { fontSize: 13, color: '#00ABE4', fontWeight: '600' },
  contactCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, marginBottom: 14, shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contactIcon: { fontSize: 18 },
  contactVal: { fontSize: 14, color: '#03045E', fontWeight: '500' },
  bookBtn: { backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 15, alignItems: 'center', shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 },
  bookBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  reviewItem: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 10, shadowColor: '#03045E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  reviewUser: { fontWeight: '700', color: '#03045E' },
  reviewDate: { fontSize: 11, color: '#8AABCC' },
  reviewComment: { fontSize: 13, color: '#5A7FA8', marginTop: 4 },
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
  primaryBtn: { backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 24, marginTop: 12 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700' }
});
