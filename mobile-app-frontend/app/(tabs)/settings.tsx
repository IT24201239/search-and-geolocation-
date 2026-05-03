import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Switch, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const router = useRouter();
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);
  const [locationServices, setLocationServices] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [distanceUnit, setDistanceUnit] = useState<'km' | 'miles'>('km');

  const ToggleRow = ({
    icon, title, desc, value, onChange,
  }: { icon: string; title: string; desc: string; value: boolean; onChange: (v: boolean) => void }) => (
    <View style={styles.toggleRow}>
      <View style={styles.toggleLeft}>
        <View style={styles.toggleIconWrap}><Text style={styles.toggleIcon}>{icon}</Text></View>
        <View>
          <Text style={styles.toggleTitle}>{title}</Text>
          <Text style={styles.toggleDesc}>{desc}</Text>
        </View>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: '#CAE3F7', true: '#00ABE4' }} thumbColor="#FFFFFF" />
    </View>
  );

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
            <View style={styles.headerIconWrap}><Text style={styles.headerIcon}>⚙️</Text></View>
            <View>
              <Text style={styles.headerTitle}>Settings</Text>
              <Text style={styles.headerSub}>Customize your experience</Text>
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <ToggleRow icon="🔔" title="Push Notifications" desc="Real-time travel alerts" value={pushNotifs} onChange={setPushNotifs} />
            <View style={styles.divider} />
            <ToggleRow icon="✉️" title="Email Updates" desc="Weekly newsletters & tips" value={emailNotifs} onChange={setEmailNotifs} />
          </View>
        </View>

        {/* Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Location</Text>
          <View style={styles.card}>
            <ToggleRow icon="📍" title="Location Services" desc="Find nearby places & vendors" value={locationServices} onChange={setLocationServices} />
            <View style={styles.divider} />
            <ToggleRow icon="🌙" title="Dark Mode" desc="Switch to dark theme" value={darkMode} onChange={setDarkMode} />
          </View>
        </View>

        {/* Units */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.card}>
            <View style={styles.unitRow}>
              <View style={styles.unitLeft}>
                <View style={styles.toggleIconWrap}><Text style={styles.toggleIcon}>📏</Text></View>
                <Text style={styles.toggleTitle}>Distance Unit</Text>
              </View>
              <View style={styles.unitToggle}>
                {(['km', 'miles'] as const).map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[styles.unitBtn, distanceUnit === u && styles.unitBtnActive]}
                    onPress={() => setDistanceUnit(u)}
                  >
                    <Text style={[styles.unitBtnText, distanceUnit === u && styles.unitBtnTextActive]}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            {[
              { icon: '✏️', label: 'Edit Profile', color: '#03045E' },
              { icon: '🔑', label: 'Change Password', color: '#03045E' },
              { icon: '🗑️', label: 'Delete Account', color: '#ef4444' },
            ].map((a, i, arr) => (
              <TouchableOpacity key={a.label} style={[styles.actionRow, i < arr.length - 1 && styles.divider]} activeOpacity={0.7}>
                <View style={styles.toggleIconWrap}><Text style={styles.toggleIcon}>{a.icon}</Text></View>
                <Text style={[styles.actionLabel, { color: a.color }]}>{a.label}</Text>
                <Text style={styles.actionArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* App Info */}
        <View style={[styles.section, { paddingBottom: 40 }]}>
          <View style={styles.appInfoCard}>
            <Text style={styles.appInfoEmoji}>✈️</Text>
            <Text style={styles.appInfoName}>WanderMate</Text>
            <Text style={styles.appInfoVersion}>Version 1.0.0</Text>
            <Text style={styles.appInfoCopy}>© 2025 WanderMate Inc.</Text>
          </View>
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
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 8,
  },
  blob: { position: 'absolute', top: -50, right: -40, width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ABE4', opacity: 0.1 },
  backBtn: { marginBottom: 16 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerIconWrap: { width: 54, height: 54, borderRadius: 27, backgroundColor: 'rgba(0,171,228,0.12)', alignItems: 'center', justifyContent: 'center' },
  headerIcon: { fontSize: 26 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 13, color: '#5A7FA8', marginTop: 2 },
  section: { paddingHorizontal: 20, paddingTop: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#03045E', marginBottom: 12 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden', shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 5 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  toggleLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleIconWrap: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,171,228,0.1)', alignItems: 'center', justifyContent: 'center' },
  toggleIcon: { fontSize: 19 },
  toggleTitle: { fontSize: 14, fontWeight: '700', color: '#03045E' },
  toggleDesc: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#E9F1FA', marginHorizontal: 16 },
  unitRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  unitLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  unitToggle: { flexDirection: 'row', backgroundColor: '#E9F1FA', borderRadius: 10, padding: 3 },
  unitBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  unitBtnActive: { backgroundColor: '#00ABE4' },
  unitBtnText: { fontSize: 13, fontWeight: '700', color: '#8AABCC' },
  unitBtnTextActive: { color: '#FFFFFF' },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  actionLabel: { flex: 1, fontSize: 14, fontWeight: '700' },
  actionArrow: { fontSize: 22, color: '#CAE3F7', fontWeight: '700' },
  appInfoCard: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 24, alignItems: 'center', shadowColor: '#03045E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 4 },
  appInfoEmoji: { fontSize: 36, marginBottom: 8 },
  appInfoName: { fontSize: 18, fontWeight: '800', color: '#03045E' },
  appInfoVersion: { fontSize: 13, color: '#5A7FA8', marginTop: 4 },
  appInfoCopy: { fontSize: 12, color: '#8AABCC', marginTop: 8 },
});
