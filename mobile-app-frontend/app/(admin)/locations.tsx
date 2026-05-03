import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, StatusBar, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { API } from '@/constants/api';

export default function AdminLocationsScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [token, setToken] = useState('');
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [activeField, setActiveField] = useState('');
  const [formOpen, setFormOpen] = useState(true);

  useEffect(() => { 
    const getToken = async () => {
      const t = await AsyncStorage.getItem('token');
      if (t) setToken(t);
    };
    getToken();
    fetchLocations(); 
  }, []);

  const fetchLocations = async () => {
    setFetching(true);
    try {
      const res = await fetch(`${API}/api/location`);
      if (res.ok) { 
        const d = await res.json(); 
        setLocations(d); 
      } else {
        const errText = await res.text();
        console.error('Fetch locations error:', errText);
      }
    } catch (_e) {
      console.error('Fetch locations network error:', _e);
    } finally { setFetching(false); }
  };

  const handleAdd = async () => {
    if (!name || !latitude || !longitude) { Alert.alert('Missing Fields', 'Name, latitude and longitude are required.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ 
          name, 
          description, 
          latitude: parseFloat(latitude), 
          longitude: parseFloat(longitude),
          geometry: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] }
        }),
      });
      if (res.ok) {
        Alert.alert('✅ Success', 'Location added successfully!');
        setName(''); setDescription(''); setLatitude(''); setLongitude('');
        fetchLocations();
      } else { const err = await res.text(); Alert.alert('Error', err); }
    } catch (_e) { Alert.alert('Error', 'Failed to add location'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Location', 'Are you sure you want to delete this location?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${API}/api/location/${id}`, {
              method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` },
            });
            if (res.ok) { 
              Alert.alert('Deleted', 'Location removed.'); 
              fetchLocations(); 
            } else {
              const err = await res.text();
              Alert.alert('Error', `Failed to delete: ${err}`);
            }
          } catch (_e) { 
            Alert.alert('Error', 'Failed to delete'); 
          }
        },
      },
    ]);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(admin)/dashboard');
    }
  };

  const Field = ({ label, icon, value, onChange, placeholder, keyboard = 'default' as any, field = '' }: any) => (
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
          keyboardType={keyboard}
          autoCapitalize="none"
          onFocus={() => setActiveField(field)}
          onBlur={() => setActiveField('')}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <View style={styles.headerBlob} />
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.headerRow}>
            <View style={styles.headerIconWrap}>
              <Text style={styles.headerIcon}>⚙️</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>Admin Panel</Text>
              <Text style={styles.headerSub}>Manage Visiting Locations</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>{locations.length}</Text>
              <Text style={styles.statLabel}>Locations</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNum}>Active</Text>
              <Text style={styles.statLabel}>Status</Text>
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <TouchableOpacity style={styles.formToggle} onPress={() => setFormOpen(!formOpen)}>
            <Text style={styles.formToggleTitle}>➕ Add New Location</Text>
            <Text style={styles.formToggleIcon}>{formOpen ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {formOpen && (
            <View style={styles.formBody}>
              <Field label="LOCATION NAME *" icon="📍" value={name} onChange={setName} placeholder="e.g. Eiffel Tower" field="name" />
              <Field label="DESCRIPTION" icon="📝" value={description} onChange={setDescription} placeholder="Describe this place..." field="desc" />
              <View style={styles.coordRow}>
                <View style={{ flex: 1 }}>
                  <Field label="LATITUDE *" icon="🧭" value={latitude} onChange={setLatitude} placeholder="34.0522" keyboard="numeric" field="lat" />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="LONGITUDE *" icon="🗺️" value={longitude} onChange={setLongitude} placeholder="-118.24" keyboard="numeric" field="lng" />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.addBtn, loading && { opacity: 0.7 }]}
                onPress={handleAdd}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.addBtnText}>Add Location</Text>}
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.listSection}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>All Locations</Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchLocations}>
              <Text style={styles.refreshText}>↻ Refresh</Text>
            </TouchableOpacity>
          </View>

          {fetching ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color="#00ABE4" size="large" />
              <Text style={styles.loadingText}>Loading locations...</Text>
            </View>
          ) : locations.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyText}>No locations added yet.</Text>
            </View>
          ) : (
            locations.map((loc: any) => (
              <View key={loc._id} style={styles.locCard}>
                <View style={styles.locIconWrap}>
                  <Text style={styles.locIcon}>📍</Text>
                </View>
                <View style={styles.locInfo}>
                  <Text style={styles.locName}>{loc.name}</Text>
                  <Text style={styles.locDesc} numberOfLines={2}>{loc.description || 'No description'}</Text>
                  {loc.latitude && (
                    <Text style={styles.locCoords}>
                      {parseFloat(loc.latitude).toFixed(4)}, {parseFloat(loc.longitude).toFixed(4)}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(loc._id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: {
    backgroundColor: '#FFFFFF', paddingTop: 56, paddingBottom: 24, paddingHorizontal: 22,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden',
    elevation: 9, boxShadow: '0px 6px 22px rgba(3, 4, 94, 0.09)',
  },
  headerBlob: { position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.1 },
  backBtn: { marginBottom: 16 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  headerIconWrap: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerIcon: { fontSize: 26 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 13, color: '#5A7FA8', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 14, padding: 14, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  statLabel: { fontSize: 12, color: '#5A7FA8', fontWeight: '600', marginTop: 2 },
  formSection: { margin: 20, backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden', elevation: 6, boxShadow: '0px 4px 14px rgba(3, 4, 94, 0.08)' },
  formToggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18, borderBottomWidth: 1, borderBottomColor: '#E9F1FA' },
  formToggleTitle: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  formToggleIcon: { color: '#00ABE4', fontSize: 13, fontWeight: '700' },
  formBody: { padding: 18, gap: 14 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', color: '#00ABE4', letterSpacing: 1 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E9F1FA', borderRadius: 12, paddingHorizontal: 12, borderWidth: 1.5, borderColor: 'transparent' },
  inputFocused: { borderColor: '#00ABE4', backgroundColor: '#FFFFFF' },
  inputIcon: { fontSize: 15, marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#03045E', paddingVertical: 12 },
  coordRow: { flexDirection: 'row', gap: 10 },
  addBtn: { backgroundColor: '#00ABE4', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 4, elevation: 7, boxShadow: '0px 5px 12px rgba(0, 171, 228, 0.35)' },
  addBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  listSection: { paddingHorizontal: 20, paddingBottom: 40 },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  listTitle: { fontSize: 18, fontWeight: '800', color: '#03045E' },
  refreshBtn: { backgroundColor: 'rgba(0,171,228,0.12)', borderRadius: 50, paddingHorizontal: 14, paddingVertical: 6 },
  refreshText: { color: '#00ABE4', fontSize: 13, fontWeight: '700' },
  loadingWrap: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  loadingText: { color: '#5A7FA8', fontSize: 14 },
  emptyWrap: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#5A7FA8', fontSize: 15 },
  locCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, marginBottom: 12, gap: 12, elevation: 4, boxShadow: '0px 3px 10px rgba(3, 4, 94, 0.07)' },
  locIconWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  locIcon: { fontSize: 22 },
  locInfo: { flex: 1 },
  locName: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  locDesc: { fontSize: 12, color: '#5A7FA8', marginTop: 2, lineHeight: 17 },
  locCoords: { fontSize: 11, color: '#00ABE4', fontWeight: '600', marginTop: 5 },
  deleteBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { fontSize: 18 },
});
