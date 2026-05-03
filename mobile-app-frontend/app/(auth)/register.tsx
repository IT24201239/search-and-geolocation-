import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Animated, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { API } from '@/constants/api';

// ── Field component defined OUTSIDE RegisterScreen to prevent remounting ──
interface FieldProps {
  label: string;
  icon: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  secure?: boolean;
  keyboard?: 'default' | 'numeric' | 'email-address';
  field: string;
  activeField: string;
  onFocus: (f: string) => void;
  onBlur: () => void;
}

function Field({
  label, icon, value, onChange, placeholder,
  secure = false, keyboard = 'default',
  field, activeField, onFocus, onBlur,
}: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, activeField === field && styles.inputFocused]}>
        <Text style={styles.inputIcon}>{icon}</Text>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#8AABCC"
          value={value}
          onChangeText={onChange}
          secureTextEntry={secure}
          keyboardType={keyboard}
          autoCapitalize="none"
          onFocus={() => onFocus(field)}
          onBlur={onBlur}
        />
      </View>
    </View>
  );
}

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isVendor, setIsVendor] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeField, setActiveField] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 9, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, []);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const payload: any = { 
        name, email, password, role: isVendor ? 'vendor' : 'tourist',
        businessName: isVendor ? businessName : undefined,
        businessDescription: isVendor ? businessDescription : undefined,
        phoneNumber: isVendor ? phoneNumber : undefined
      };
      if (isVendor) {
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);

        if (isNaN(lat) || isNaN(lng)) {
          setError('Please enter valid numeric values for latitude and longitude');
          setLoading(false);
          return;
        }

        if (lat < -90 || lat > 90) {
          setError('Latitude must be between -90 and 90');
          setLoading(false);
          return;
        }

        if (lng < -180 || lng > 180) {
          setError('Longitude must be between -180 and 180');
          setLoading(false);
          return;
        }

        payload.latitude = lat;
        payload.longitude = lng;
      }
      const res = await fetch(`${API}/api/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      console.log('Register API response:', data);
      
      if (res.ok) {
        const token = data.token;
        const user = data.user || data; // Handle both {token, user} and just user object
        const role = user.role || 'tourist';

        if (token) {
          await AsyncStorage.setItem('token', token);
          await AsyncStorage.setItem('userRole', role);
          console.log('Register token and role saved:', !!token, role);
          
          if (role === 'admin') {
            router.replace('/(admin)/dashboard');
          } else if (role === 'vendor') {
            router.replace('/(vendor)/dashboard');
          } else {
            router.replace('/(tabs)');
          }
        } else {
          setError('Account created but no token received. Please login manually.');
        }
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (e) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fieldProps = {
    activeField,
    onFocus: setActiveField,
    onBlur: () => setActiveField(''),
  };

  return (
    <View style={styles.container}>
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(auth)/login')}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Animated.View
            style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <Text style={styles.headerIcon}>🌍</Text>
              </View>
              <Text style={styles.title}>Join WanderMate</Text>
              <Text style={styles.subtitle}>Create your account to start exploring</Text>
            </View>

            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}

            {/* Role Toggle */}
            <View style={styles.roleCard}>
              <View style={styles.roleTextWrap}>
                <Text style={styles.roleTitle}>{isVendor ? '🏪 Vendor' : '🧳 Tourist'}</Text>
                <Text style={styles.roleDesc}>
                  {isVendor ? 'Register your business' : 'Explore as a tourist'}
                </Text>
              </View>
              <Switch
                value={isVendor}
                onValueChange={setIsVendor}
                trackColor={{ false: '#CAE3F7', true: '#00ABE4' }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              <Field
                label="FULL NAME"
                icon="👤"
                value={name}
                onChange={setName}
                placeholder="John Doe"
                field="name"
                {...fieldProps}
              />
              <Field
                label="EMAIL ADDRESS"
                icon="✉️"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                keyboard="email-address"
                field="email"
                {...fieldProps}
              />
              <Field
                label="PASSWORD"
                icon="🔒"
                value={password}
                onChange={setPassword}
                placeholder="Min 8 characters"
                secure
                field="password"
                {...fieldProps}
              />

              {isVendor && (
                <View style={styles.vendorSection}>
                  <View style={styles.vendorSectionHeader}>
                    <View style={styles.vendorDot} />
                    <Text style={styles.vendorSectionTitle}>Business Details</Text>
                  </View>
                  <Field
                    label="BUSINESS NAME"
                    icon="🏢"
                    value={businessName}
                    onChange={setBusinessName}
                    placeholder="e.g. Star Tours"
                    field="bizName"
                    {...fieldProps}
                  />
                  <Field
                    label="PHONE NUMBER"
                    icon="📞"
                    value={phoneNumber}
                    onChange={setPhoneNumber}
                    placeholder="+1 234 567 890"
                    keyboard="numeric"
                    field="phone"
                    {...fieldProps}
                  />
                  <Field
                    label="BUSINESS DESCRIPTION"
                    icon="📝"
                    value={businessDescription}
                    onChange={setBusinessDescription}
                    placeholder="Briefly describe your services..."
                    field="bizDesc"
                    {...fieldProps}
                  />

                  <View style={[styles.vendorSectionHeader, { marginTop: 10 }]}>
                    <View style={styles.vendorDot} />
                    <Text style={styles.vendorSectionTitle}>Business Location</Text>
                  </View>
                  <Field
                    label="LATITUDE"
                    icon="📍"
                    value={latitude}
                    onChange={setLatitude}
                    placeholder="e.g. 34.0522"
                    keyboard="numeric"
                    field="lat"
                    {...fieldProps}
                  />
                  <Field
                    label="LONGITUDE"
                    icon="📍"
                    value={longitude}
                    onChange={setLongitude}
                    placeholder="e.g. -118.2437"
                    keyboard="numeric"
                    field="lng"
                    {...fieldProps}
                  />
                </View>
              )}
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.registerBtn, loading && { opacity: 0.7 }]}
              onPress={handleRegister}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.registerBtnText}>Create Account</Text>
              }
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLinkText}>
                Already have an account?{' '}
                <Text style={styles.loginLinkBold}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA', overflow: 'hidden' },
  blob1: {
    position: 'absolute', top: -80, right: -60,
    width: 250, height: 250, borderRadius: 125,
    backgroundColor: '#00ABE4', opacity: 0.13,
  },
  blob2: {
    position: 'absolute', bottom: -100, left: -80,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: '#00ABE4', opacity: 0.1,
  },
  scroll: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 48 },
  backBtn: { marginBottom: 16 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 30, padding: 26,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1, shadowRadius: 24, elevation: 12,
    ...Platform.select({
      web: {
        boxShadow: '0px 12px 24px rgba(3, 4, 94, 0.1)',
      }
    }),
  },
  header: { alignItems: 'center', marginBottom: 22 },
  iconWrap: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: 'rgba(0,171,228,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  headerIcon: { fontSize: 32 },
  title: { fontSize: 24, fontWeight: '800', color: '#03045E' },
  subtitle: { fontSize: 14, color: '#5A7FA8', marginTop: 4 },
  errorBox: {
    backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#FECACA', marginBottom: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 13 },
  roleCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E9F1FA', borderRadius: 16, padding: 16,
    marginBottom: 20, borderWidth: 1.5, borderColor: 'rgba(0,171,228,0.2)',
  },
  roleTextWrap: { flex: 1 },
  roleTitle: { fontSize: 16, fontWeight: '700', color: '#03045E' },
  roleDesc: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  form: { gap: 14, marginBottom: 24 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', color: '#00ABE4', letterSpacing: 1 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#E9F1FA', borderRadius: 14,
    paddingHorizontal: 14, borderWidth: 1.5, borderColor: 'transparent',
  },
  inputFocused: { borderColor: '#00ABE4', backgroundColor: '#FFFFFF' },
  inputIcon: { fontSize: 15, marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#03045E', paddingVertical: 13 },
  vendorSection: {
    gap: 14, padding: 16,
    backgroundColor: 'rgba(0,171,228,0.05)',
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,171,228,0.15)',
  },
  vendorSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  vendorDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00ABE4' },
  vendorSectionTitle: { fontSize: 13, fontWeight: '700', color: '#03045E' },
  registerBtn: {
    backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 17,
    alignItems: 'center', shadowColor: '#00ABE4',
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8,
    ...Platform.select({
      web: {
        boxShadow: '0px 6px 14px rgba(0, 171, 228, 0.35)',
      }
    }),
  },
  registerBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  loginLink: { alignItems: 'center', marginTop: 18 },
  loginLinkText: { fontSize: 14, color: '#5A7FA8' },
  loginLinkBold: { color: '#00ABE4', fontWeight: '700' },
});
