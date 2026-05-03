import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

export default function CreateBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [selectedService, setSelectedService] = useState<any>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [availability, setAvailability] = useState<any>(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await fetch(`${API}/api/services`);
      if (res.ok) {
        const data = await res.json();
        setServices(data);
        if (params.serviceId) {
          const preselected = data.find((s: any) => s._id === params.serviceId);
          if (preselected) setSelectedService(preselected);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!selectedService || !date) {
      Alert.alert('Error', 'Please select a service and date first.');
      return;
    }
    
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/bookings/check-availability?serviceId=${selectedService._id}&date=${date}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setAvailability(data);
        if (!data.available) {
          Alert.alert('Unavailable', 'This service is fully booked for the selected date.');
        } else {
          Alert.alert('Available!', `${data.slotsLeft} slots left for this date.`);
        }
      } else {
        Alert.alert('Error', data.message || 'Could not check availability.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to check availability.');
    }
  };

  const handleSubmit = async () => {
    if (!selectedService || !date || !time) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          serviceId: selectedService._id,
          vendorId: selectedService.vendorId._id || selectedService.vendorId,
          date,
          time,
          notes,
          price: selectedService.price
        })
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success', 'Booking created successfully!');
        router.back();
      } else {
        Alert.alert('Error', data.message || 'Could not create booking.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Create Booking</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Select Service</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.serviceList}>
          {services.map(s => (
            <TouchableOpacity 
              key={s._id} 
              style={[styles.serviceCard, selectedService?._id === s._id && styles.selectedServiceCard]}
              onPress={() => { setSelectedService(s); setAvailability(null); }}
            >
              <Text style={[styles.serviceName, selectedService?._id === s._id && styles.selectedText]}>{s.name}</Text>
              <Text style={[styles.servicePrice, selectedService?._id === s._id && styles.selectedText]}>${s.price}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {selectedService && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Booking Summary</Text>
            <Text style={styles.previewText}>Service: {selectedService.name}</Text>
            <Text style={styles.previewText}>Price: ${selectedService.price}</Text>
          </View>
        )}

        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g. 2026-06-15" 
          placeholderTextColor="#8AABCC"
          value={date} 
          onChangeText={(text) => { setDate(text); setAvailability(null); }} 
        />
        
        <TouchableOpacity style={styles.checkBtn} onPress={checkAvailability}>
          <Text style={styles.checkBtnText}>Check Availability</Text>
        </TouchableOpacity>

        {availability && (
          <Text style={[styles.availabilityText, !availability.available && styles.unavailableText]}>
            {availability.available ? `Available: ${availability.slotsLeft} slots left` : 'Fully booked for this date'}
          </Text>
        )}

        <Text style={styles.label}>Time</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g. 10:00 AM" 
          placeholderTextColor="#8AABCC"
          value={time} 
          onChangeText={setTime} 
        />

        <Text style={styles.label}>Notes (Optional)</Text>
        <TextInput 
          style={[styles.input, styles.textArea]} 
          placeholder="Any special requests?" 
          placeholderTextColor="#8AABCC"
          value={notes} 
          onChangeText={setNotes} 
          multiline 
        />

        <TouchableOpacity 
          style={[styles.submitBtn, (!selectedService || !date || !time) && styles.disabledBtn]} 
          onPress={handleSubmit}
          disabled={!selectedService || !date || !time || submitting || (availability && !availability.available)}
        >
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Confirm Booking</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: { padding: 22, paddingTop: 60, backgroundColor: '#FFF', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#03045E' },
  form: { padding: 20 },
  label: { fontSize: 14, fontWeight: '700', color: '#03045E', marginBottom: 8, marginTop: 10 },
  input: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, fontSize: 15, color: '#03045E', marginBottom: 15, borderWidth: 1, borderColor: '#D1E0F0' },
  textArea: { height: 100, textAlignVertical: 'top' },
  serviceList: { marginBottom: 15 },
  serviceCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginRight: 10, borderWidth: 1, borderColor: '#D1E0F0', width: 150 },
  selectedServiceCard: { backgroundColor: '#00ABE4', borderColor: '#00ABE4' },
  serviceName: { fontSize: 16, fontWeight: '700', color: '#03045E', marginBottom: 5 },
  servicePrice: { fontSize: 14, color: '#00ABE4', fontWeight: '800' },
  selectedText: { color: '#FFF' },
  previewCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#D1E0F0', borderLeftWidth: 4, borderLeftColor: '#00ABE4' },
  previewTitle: { fontSize: 14, fontWeight: '800', color: '#00ABE4', marginBottom: 5 },
  previewText: { fontSize: 14, color: '#03045E', marginBottom: 3 },
  checkBtn: { backgroundColor: '#E9F1FA', padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#00ABE4' },
  checkBtnText: { color: '#00ABE4', fontWeight: '700' },
  availabilityText: { fontSize: 13, color: '#16a34a', fontWeight: '600', marginBottom: 15, textAlign: 'center' },
  unavailableText: { color: '#ef4444' },
  submitBtn: { backgroundColor: '#00ABE4', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  disabledBtn: { opacity: 0.5 },
  submitBtnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});
