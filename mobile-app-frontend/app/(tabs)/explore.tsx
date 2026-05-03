import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, StatusBar, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { API } from '@/constants/api';

export default function ExploreScreen() {
  const router = useRouter();
  const [latitude, setLatitude]   = useState('');
  const [longitude, setLongitude] = useState('');
  const [locations, setLocations] = useState<any[]>([]);
  const [vendors, setVendors]     = useState<any[]>([]);
  const [loading, setLoading]     = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [searched, setSearched]   = useState(false);
  const [activeTab, setActiveTab] = useState<'places' | 'vendors'>('places');
  const [latFocus, setLatFocus]   = useState(false);
  const [lngFocus, setLngFocus]   = useState(false);

  const searchNearby = async (lat?: string, lng?: string) => {
    const useLat = lat || latitude;
    const useLng = lng || longitude;
    if (!useLat || !useLng) return;
    setLoading(true);
    setSearched(false);
    try {
      const [locRes, venRes] = await Promise.all([
        fetch(`${API}/api/location/nearby?latitude=${useLat}&longitude=${useLng}`),
        fetch(`${API}/api/users/vendors?latitude=${useLat}&longitude=${useLng}&maxDistance=50000`)
      ]);
      setLocations(locRes.ok ? await locRes.json() : []);
      setVendors(venRes.ok  ? await venRes.json()  : []);
    } catch {
      setLocations([]); setVendors([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  const useGPS = async () => {
    setGpsLoading(true);
    try {
      // Try native Geolocation (works on device/emulator with expo-location)
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => {
            const lat = String(pos.coords.latitude);
            const lng = String(pos.coords.longitude);
            setLatitude(lat);
            setLongitude(lng);
            setGpsLoading(false);
            searchNearby(lat, lng);
          },
          () => {
            // Fallback: demo coordinates (Colombo, Sri Lanka)
            setLatitude('6.9271');
            setLongitude('79.8612');
            setGpsLoading(false);
            Alert.alert('GPS unavailable', 'Using demo location: Colombo, Sri Lanka');
            searchNearby('6.9271', '79.8612');
          },
          { timeout: 8000, enableHighAccuracy: false }
        );
      } else {
        setLatitude('6.9271');
        setLongitude('79.8612');
        setGpsLoading(false);
        searchNearby('6.9271', '79.8612');
      }
    } catch {
      setGpsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerBlob} />
        <Text style={styles.headerTitle}>Explore Nearby</Text>
        <Text style={styles.headerSub}>Find places & vendors around you</Text>

        <View style={styles.searchCard}>
          <View style={styles.coordRow}>
            <View style={[styles.coordInput, latFocus && styles.coordFocus]}>
              <Text style={styles.coordIcon}>🧭</Text>
              <TextInput
                style={styles.coordText}
                placeholder="Latitude"
                placeholderTextColor="#8AABCC"
                value={latitude}
                onChangeText={setLatitude}
                keyboardType="numeric"
                onFocus={() => setLatFocus(true)}
                onBlur={() => setLatFocus(false)}
              />
            </View>
            <View style={[styles.coordInput, lngFocus && styles.coordFocus]}>
              <Text style={styles.coordIcon}>🗺️</Text>
              <TextInput
                style={styles.coordText}
                placeholder="Longitude"
                placeholderTextColor="#8AABCC"
                value={longitude}
                onChangeText={setLongitude}
                keyboardType="numeric"
                onFocus={() => setLngFocus(true)}
                onBlur={() => setLngFocus(false)}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.gpsBtn} onPress={useGPS} disabled={gpsLoading} activeOpacity={0.8}>
            {gpsLoading
              ? <ActivityIndicator size="small" color="#00ABE4" />
              : <Text style={styles.gpsBtnText}>📍 Use My Location</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.searchBtn, (!latitude || !longitude) && styles.searchBtnDisabled]}
            onPress={() => searchNearby()}
            disabled={!latitude || !longitude || loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.searchBtnText}>🔍  Search Nearby</Text>
            }
          </TouchableOpacity>
        </View>
      </View>

      {/* Results */}
      {searched && (
        <View style={{ flex: 1 }}>
          <View style={styles.tabRow}>
            {(['places', 'vendors'] as const).map(tab => (
              <TouchableOpacity
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab === 'places' ? `📍 Places (${locations.length})` : `🏪 Vendors (${vendors.length})`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView contentContainerStyle={styles.resultsList} showsVerticalScrollIndicator={false}>
            {activeTab === 'places'
              ? locations.length === 0
                ? <Text style={styles.emptyResults}>No places found nearby.</Text>
                : locations.map((loc: any) => (
                  <TouchableOpacity
                    key={loc._id}
                    style={styles.resultCard}
                    onPress={() => router.push({ pathname: '/(tourist)/place-detail', params: { id: loc._id } } as any)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.resultIconWrap}>
                      <Text style={styles.resultIcon}>📍</Text>
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName}>{loc.name}</Text>
                      <Text style={styles.resultDesc} numberOfLines={2}>{loc.description}</Text>
                      {loc.distance && <Text style={styles.resultDist}>🚶 {loc.distance}</Text>}
                    </View>
                    <View style={styles.resultArrow}><Text style={styles.resultArrowText}>→</Text></View>
                  </TouchableOpacity>
                ))
              : vendors.length === 0
                ? <Text style={styles.emptyResults}>No vendors found nearby.</Text>
                : vendors.map((ven: any) => (
                  <View key={ven._id} style={styles.resultCard}>
                    <View style={[styles.resultIconWrap, { backgroundColor: 'rgba(0,150,199,0.12)' }]}>
                      <Text style={styles.resultIcon}>🏪</Text>
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName}>{ven.businessName || ven.name}</Text>
                      <Text style={styles.resultDesc}>{ven.businessDescription || ven.bio || ven.email}</Text>
                      {ven.location && <Text style={styles.resultDist}>📍 {ven.location}</Text>}
                      <View style={styles.tagsRow}>
                        {ven.verificationStatus === 'verified' && (
                          <View style={styles.verifiedTag}><Text style={styles.verifiedTagText}>✅ Verified</Text></View>
                        )}
                        {ven.languages?.slice(0,2).map((l: string) => (
                          <View key={l} style={styles.langTag}><Text style={styles.langTagText}>{l}</Text></View>
                        ))}
                      </View>
                    </View>
                    <View style={styles.resultArrow}><Text style={styles.resultArrowText}>→</Text></View>
                  </View>
                ))
            }
          </ScrollView>
        </View>
      )}

      {!searched && !loading && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🌍</Text>
          <Text style={styles.emptyTitle}>Ready to Explore?</Text>
          <Text style={styles.emptyDesc}>
            Tap "Use My Location" to find places & vendors near you automatically.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#E9F1FA' },
  header:           { backgroundColor: '#FFFFFF', paddingTop: 56, paddingHorizontal: 22, paddingBottom: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden', elevation: 8 },
  headerBlob:       { position: 'absolute', top: -50, right: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.08 },
  headerTitle:      { fontSize: 26, fontWeight: '800', color: '#03045E' },
  headerSub:        { fontSize: 14, color: '#5A7FA8', marginTop: 2, marginBottom: 20 },
  searchCard:       { backgroundColor: '#E9F1FA', borderRadius: 20, padding: 16, gap: 12 },
  coordRow:         { flexDirection: 'row', gap: 10 },
  coordInput:       { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 12, borderWidth: 1.5, borderColor: 'transparent' },
  coordFocus:       { borderColor: '#00ABE4' },
  coordIcon:        { fontSize: 14, marginRight: 8 },
  coordText:        { flex: 1, fontSize: 14, color: '#03045E', paddingVertical: 11 },
  gpsBtn:           { borderRadius: 12, paddingVertical: 11, alignItems: 'center', borderWidth: 1.5, borderColor: '#00ABE4', backgroundColor: 'rgba(0,171,228,0.06)' },
  gpsBtnText:       { color: '#00ABE4', fontSize: 14, fontWeight: '700' },
  searchBtn:        { backgroundColor: '#00ABE4', borderRadius: 14, paddingVertical: 15, alignItems: 'center', elevation: 5 },
  searchBtnDisabled:{ opacity: 0.5 },
  searchBtnText:    { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  tabRow:           { flexDirection: 'row', marginHorizontal: 20, marginTop: 20, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 4, elevation: 3 },
  tab:              { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabActive:        { backgroundColor: '#00ABE4' },
  tabText:          { fontSize: 13, fontWeight: '700', color: '#8AABCC' },
  tabTextActive:    { color: '#FFFFFF' },
  resultsList:      { padding: 20, gap: 12, paddingBottom: 40 },
  resultCard:       { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, gap: 12, elevation: 4 },
  resultIconWrap:   { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  resultIcon:       { fontSize: 22 },
  resultInfo:       { flex: 1 },
  resultName:       { fontSize: 15, fontWeight: '700', color: '#03045E' },
  resultDesc:       { fontSize: 12, color: '#5A7FA8', marginTop: 2, lineHeight: 17 },
  resultDist:       { fontSize: 12, color: '#00ABE4', fontWeight: '600', marginTop: 5 },
  resultArrow:      { width: 34, height: 34, borderRadius: 17, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center' },
  resultArrowText:  { color: '#00ABE4', fontSize: 16, fontWeight: '700' },
  tagsRow:          { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  verifiedTag:      { backgroundColor: '#dcfce7', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  verifiedTagText:  { fontSize: 10, fontWeight: '700', color: '#16a34a' },
  langTag:          { backgroundColor: '#E9F1FA', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  langTagText:      { fontSize: 10, color: '#5A7FA8', fontWeight: '600' },
  emptyResults:     { textAlign: 'center', color: '#5A7FA8', fontSize: 15, marginTop: 40 },
  emptyState:       { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 60 },
  emptyEmoji:       { fontSize: 64, marginBottom: 16 },
  emptyTitle:       { fontSize: 22, fontWeight: '800', color: '#03045E', marginBottom: 10 },
  emptyDesc:        { fontSize: 14, color: '#5A7FA8', textAlign: 'center', lineHeight: 21 },
});
