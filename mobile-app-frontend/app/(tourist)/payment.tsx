import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Alert, ActivityIndicator, TextInput
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API } from '@/constants/api';

export default function PaymentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ bookingId: string; amount: string; serviceName: string }>();

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry]         = useState('');
  const [cvv, setCvv]               = useState('');
  const [cardName, setCardName]     = useState('');
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid]             = useState(false);

  const formatCard = (text: string) =>
    text.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);

  const formatExpiry = (text: string) =>
    text.replace(/\D/g, '').replace(/^(\d{2})/, '$1/').slice(0, 5);

  const handlePay = async () => {
    if (!cardName || cardNumber.replace(/\s/g,'').length < 16 || expiry.length < 5 || cvv.length < 3) {
      Alert.alert('Incomplete', 'Please fill in all card details correctly.');
      return;
    }
    setProcessing(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API}/api/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          bookingId: params.bookingId,
          amount:    parseFloat(params.amount),
          currency:  'usd',
          method:    'card'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPaid(true);
      } else {
        Alert.alert('Payment Failed', data.message || 'Please try again.');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (paid) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successCard}>
          <Text style={styles.successIcon}>🎉</Text>
          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.successMsg}>
            Your payment of ${params.amount} has been processed.{'\n'}Your trip is now confirmed!
          </Text>
          <View style={styles.successDetail}>
            <Text style={styles.successDetailLabel}>Service</Text>
            <Text style={styles.successDetailValue}>{params.serviceName}</Text>
          </View>
          <View style={styles.successDetail}>
            <Text style={styles.successDetailLabel}>Amount Paid</Text>
            <Text style={[styles.successDetailValue, { color: '#16a34a' }]}>${params.amount}</Text>
          </View>
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.replace('/(tabs)/bookings')}>
            <Text style={styles.doneBtnText}>View My Bookings</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionLabel}>ORDER SUMMARY</Text>
          <Text style={styles.summaryService}>{params.serviceName}</Text>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>${params.amount}</Text>
          </View>
        </View>

        {/* Card Visual */}
        <View style={styles.cardVisual}>
          <View style={styles.cardChip} />
          <Text style={styles.cardNumberDisplay}>
            {cardNumber || '•••• •••• •••• ••••'}
          </Text>
          <View style={styles.cardBottom}>
            <View>
              <Text style={styles.cardFieldLabel}>CARD HOLDER</Text>
              <Text style={styles.cardFieldValue}>{cardName || 'YOUR NAME'}</Text>
            </View>
            <View>
              <Text style={styles.cardFieldLabel}>EXPIRES</Text>
              <Text style={styles.cardFieldValue}>{expiry || 'MM/YY'}</Text>
            </View>
          </View>
        </View>

        {/* Card Form */}
        <View style={styles.form}>
          <Text style={styles.formLabel}>CARD HOLDER NAME</Text>
          <TextInput
            style={styles.input}
            value={cardName}
            onChangeText={setCardName}
            placeholder="John Doe"
            placeholderTextColor="#8AABCC"
            autoCapitalize="words"
          />

          <Text style={styles.formLabel}>CARD NUMBER</Text>
          <TextInput
            style={styles.input}
            value={cardNumber}
            onChangeText={t => setCardNumber(formatCard(t))}
            placeholder="1234 5678 9012 3456"
            placeholderTextColor="#8AABCC"
            keyboardType="numeric"
            maxLength={19}
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.formLabel}>EXPIRY DATE</Text>
              <TextInput
                style={styles.input}
                value={expiry}
                onChangeText={t => setExpiry(formatExpiry(t))}
                placeholder="MM/YY"
                placeholderTextColor="#8AABCC"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.formLabel}>CVV</Text>
              <TextInput
                style={styles.input}
                value={cvv}
                onChangeText={t => setCvv(t.replace(/\D/g,'').slice(0,3))}
                placeholder="•••"
                placeholderTextColor="#8AABCC"
                keyboardType="numeric"
                secureTextEntry
                maxLength={3}
              />
            </View>
          </View>
        </View>

        <View style={styles.secureNote}>
          <Text style={styles.secureText}>🔒 Your payment is secured and encrypted</Text>
        </View>

        <TouchableOpacity
          style={[styles.payBtn, processing && { opacity: 0.7 }]}
          onPress={handlePay}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.payBtnText}>Pay ${params.amount}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#E9F1FA' },
  header:             { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 14 },
  backText:           { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:        { fontSize: 22, fontWeight: '800', color: '#03045E' },
  scroll:             { padding: 20, paddingBottom: 60 },
  summaryCard:        { backgroundColor: '#FFF', borderRadius: 18, padding: 18, marginBottom: 24, elevation: 3 },
  sectionLabel:       { fontSize: 10, fontWeight: '800', color: '#00ABE4', letterSpacing: 1, marginBottom: 8 },
  summaryService:     { fontSize: 17, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  divider:            { height: 1, backgroundColor: '#E9F1FA', marginBottom: 12 },
  totalRow:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel:         { fontSize: 14, fontWeight: '700', color: '#5A7FA8' },
  totalAmount:        { fontSize: 26, fontWeight: '800', color: '#00ABE4' },
  cardVisual:         { backgroundColor: '#03045E', borderRadius: 20, padding: 24, marginBottom: 24, elevation: 8 },
  cardChip:           { width: 36, height: 28, backgroundColor: '#f59e0b', borderRadius: 6, marginBottom: 20 },
  cardNumberDisplay:  { fontSize: 18, fontWeight: '700', color: '#FFF', letterSpacing: 3, marginBottom: 20 },
  cardBottom:         { flexDirection: 'row', justifyContent: 'space-between' },
  cardFieldLabel:     { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  cardFieldValue:     { fontSize: 13, color: '#FFF', fontWeight: '700' },
  form:               { marginBottom: 16 },
  formLabel:          { fontSize: 10, fontWeight: '800', color: '#00ABE4', letterSpacing: 1, marginBottom: 6, marginTop: 12 },
  input:              { backgroundColor: '#FFF', borderRadius: 14, padding: 14, fontSize: 15, color: '#03045E', elevation: 1 },
  row:                { flexDirection: 'row' },
  secureNote:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  secureText:         { fontSize: 12, color: '#5A7FA8', fontWeight: '600' },
  payBtn:             { backgroundColor: '#00ABE4', borderRadius: 18, paddingVertical: 18, alignItems: 'center', elevation: 4 },
  payBtnText:         { color: '#FFF', fontWeight: '800', fontSize: 17 },
  successContainer:   { flex: 1, backgroundColor: '#E9F1FA', justifyContent: 'center', padding: 24 },
  successCard:        { backgroundColor: '#FFF', borderRadius: 28, padding: 32, alignItems: 'center', elevation: 8 },
  successIcon:        { fontSize: 72, marginBottom: 16 },
  successTitle:       { fontSize: 26, fontWeight: '800', color: '#03045E', marginBottom: 10 },
  successMsg:         { fontSize: 14, color: '#5A7FA8', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  successDetail:      { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E9F1FA' },
  successDetailLabel: { fontSize: 13, color: '#5A7FA8' },
  successDetailValue: { fontSize: 13, fontWeight: '700', color: '#03045E' },
  doneBtn:            { backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 40, marginTop: 24 },
  doneBtnText:        { color: '#FFF', fontWeight: '800', fontSize: 15 },
});
