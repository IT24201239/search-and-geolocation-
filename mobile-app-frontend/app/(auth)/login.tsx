import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Animated, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { API } from '@/constants/api';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(slideAnim, { toValue: 0, tension: 55, friction: 9, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      console.log('Login API response:', data);
      if (res.ok) { 
        if (data.token) {
          await AsyncStorage.setItem('token', data.token);
          await AsyncStorage.setItem('userRole', data.user.role || 'tourist');
          console.log('Token and Role saved:', !!data.token, data.user.role);
          
          if (data.user.role === 'admin') {
            router.replace('/(admin)/dashboard');
          } else if (data.user.role === 'vendor') {
            router.replace('/(vendor)/dashboard');
          } else {
            router.replace('/(tabs)'); 
          }
        } else {
          setError('Server did not return a token.');
        }
      }
      else { setError(data.message || 'Invalid credentials'); }
    } catch (_e) { setError('Connection error. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <KeyboardAvoidingView style={{ flex: 1, width: '100%' }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <TouchableOpacity style={styles.backBtn} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)')}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <Text style={styles.headerIcon}>👤</Text>
              </View>
              <Text style={styles.title}>Welcome Back</Text>
              <Text style={styles.subtitle}>Sign in to continue your journey</Text>
            </View>

            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}

            {/* Inputs */}
            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <View style={[styles.inputWrap, emailFocused && styles.inputFocused]}>
                  <Text style={styles.inputIcon}>✉️</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="#8AABCC"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>PASSWORD</Text>
                <View style={[styles.inputWrap, passFocused && styles.inputFocused]}>
                  <Text style={styles.inputIcon}>🔒</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Your password"
                    placeholderTextColor="#8AABCC"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    onFocus={() => setPassFocused(true)}
                    onBlur={() => setPassFocused(false)}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Text style={styles.showBtn}>{showPassword ? 'Hide' : 'Show'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.forgotBtn}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Sign In</Text>}
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </View>

            <TouchableOpacity style={styles.registerBtn} onPress={() => router.push('/(auth)/register')} activeOpacity={0.8}>
              <Text style={styles.registerBtnText}>Create New Account</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.guestBtn} onPress={() => router.replace('/(tabs)')} activeOpacity={0.8}>
              <Text style={styles.guestBtnText}>Continue as Guest →</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA', overflow: 'hidden' },
  blob1: { position: 'absolute', top: -100, left: -80, width: 300, height: 300, borderRadius: 150, backgroundColor: '#00ABE4', opacity: 0.15 },
  blob2: { position: 'absolute', bottom: -120, right: -80, width: 280, height: 280, borderRadius: 140, backgroundColor: '#00ABE4', opacity: 0.1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 48 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 30, padding: 28,
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12, shadowRadius: 28, elevation: 14,
    ...Platform.select({
      web: {
        boxShadow: '0px 12px 28px rgba(3, 4, 94, 0.12)',
      }
    }),
  },
  header: { alignItems: 'center', marginBottom: 28 },
  iconWrap: { width: 76, height: 76, borderRadius: 38, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  headerIcon: { fontSize: 32 },
  title: { fontSize: 26, fontWeight: '800', color: '#03045E', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: '#5A7FA8', marginTop: 5 },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 12, padding: 13, borderWidth: 1, borderColor: '#FECACA', marginBottom: 18 },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '500' },
  form: { gap: 16, marginBottom: 24 },
  fieldGroup: { gap: 7 },
  label: { fontSize: 11, fontWeight: '700', color: '#00ABE4', letterSpacing: 1.1, textTransform: 'uppercase' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E9F1FA', borderRadius: 14, paddingHorizontal: 14, borderWidth: 1.5, borderColor: 'transparent' },
  inputFocused: { borderColor: '#00ABE4', backgroundColor: '#FFFFFF' },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#03045E', paddingVertical: 13 },
  showBtn: { fontSize: 13, fontWeight: '700', color: '#00ABE4' },
  forgotBtn: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 13, color: '#00ABE4', fontWeight: '600' },
  loginBtn: {
    backgroundColor: '#00ABE4', borderRadius: 16, paddingVertical: 17,
    alignItems: 'center', shadowColor: '#00ABE4',
    shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.38, shadowRadius: 16, elevation: 9,
    ...Platform.select({
      web: {
        boxShadow: '0px 7px 16px rgba(0, 171, 228, 0.38)',
      }
    }),
  },
  loginBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: '#CAE3F7' },
  dividerText: { fontSize: 13, color: '#8AABCC', fontWeight: '500' },
  registerBtn: {
    borderRadius: 16, paddingVertical: 15, alignItems: 'center',
    borderWidth: 1.5, borderColor: '#00ABE4', backgroundColor: 'rgba(0,171,228,0.05)',
    marginBottom: 10,
  },
  registerBtnText: { color: '#00ABE4', fontSize: 15, fontWeight: '700' },
  guestBtn: { alignItems: 'center', paddingVertical: 10 },
  guestBtnText: { color: '#5A7FA8', fontSize: 13, fontWeight: '600' },
});
