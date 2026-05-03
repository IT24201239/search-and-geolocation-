import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  StatusBar, TextInput, Dimensions, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

const { width } = Dimensions.get('window');

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <TouchableOpacity key={s} onPress={() => onChange(s)}>
          <Text style={{ fontSize: 40, color: s <= value ? '#f59e0b' : '#CAE3F7' }}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function FeedbackScreen() {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitFeedback = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter your feedback message.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('token');
      console.log('Submitting feedback...', { rating, message, hasToken: !!token });

      if (!token) {
        alert('You must be logged in to submit feedback.');
        setSubmitting(false);
        return;
      }

      const res = await fetch(`${API}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, message })
      });

      const data = await res.json();
      console.log('Server feedback response:', data);

      if (res.ok) {
        alert('Thank You! Your feedback has been submitted successfully.');
        if (router.canGoBack()) router.back();
        else router.replace('/(tabs)');
      } else {
        alert(data.message || 'Failed to submit feedback');
      }
    } catch (e) {
      console.error('Feedback error:', e);
      alert('Network error: Make sure the backend server is running on port 5000');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>App Feedback</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>How are we doing?</Text>
        <Text style={styles.subtitle}>We&apos;d love to hear your thoughts so we can improve your experience.</Text>

        <View style={styles.starContainer}>
          <StarPicker value={rating} onChange={setRating} />
        </View>

        <Text style={styles.label}>YOUR FEEDBACK</Text>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            placeholder="Tell us what you love or what could be better..."
            placeholderTextColor="#8AABCC"
            multiline
            value={message}
            onChangeText={setMessage}
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, submitting && { opacity: 0.7 }]} 
          onPress={submitFeedback}
          activeOpacity={0.85}
          disabled={submitting}
        >
          <Text style={styles.submitBtnText}>{submitting ? 'Submitting...' : 'Submit Feedback'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 4,
  },
  backBtn: { width: 60 },
  backText: { color: '#00ABE4', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#03045E' },
  content: { padding: 24, flex: 1 },
  title: { fontSize: 24, fontWeight: '800', color: '#03045E', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#5A7FA8', textAlign: 'center', marginBottom: 30, lineHeight: 20 },
  starContainer: { marginBottom: 30 },
  label: { fontSize: 12, fontWeight: '700', color: '#00ABE4', letterSpacing: 1, marginBottom: 10, marginLeft: 4 },
  inputWrap: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, height: 160, marginBottom: 30, shadowColor: '#03045E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  input: { flex: 1, fontSize: 16, color: '#03045E', textAlignVertical: 'top' },
  submitBtn: { backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: '#00ABE4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
