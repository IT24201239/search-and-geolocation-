import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const TRIPS = [
  {
    id: 't1', name: 'Morocco Adventure', status: 'Upcoming', date: 'Jun 15 – Jun 22, 2025',
    places: ['Marrakech', 'Fes', 'Sahara Desert'], emoji: '🏜️', color: '#ADE8F4',
  },
  {
    id: 't2', name: 'Paris Getaway', status: 'Completed', date: 'Mar 10 – Mar 14, 2025',
    places: ['Eiffel Tower', 'Louvre', 'Montmartre'], emoji: '🗼', color: '#90E0EF',
  },
  {
    id: 't3', name: 'Bali Retreat', status: 'Completed', date: 'Jan 5 – Jan 12, 2025',
    places: ['Ubud', 'Seminyak', 'Tanah Lot'], emoji: '🌴', color: '#CAF0F8',
  },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Upcoming: { bg: 'rgba(0,171,228,0.15)', text: '#00ABE4' },
  Completed: { bg: 'rgba(34,197,94,0.15)', text: '#16a34a' },
  Cancelled: { bg: 'rgba(239,68,68,0.15)', text: '#dc2626' },
};

export default function MyTripsScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<'All' | 'Upcoming' | 'Completed'>('All');

  const filtered = activeFilter === 'All' ? TRIPS : TRIPS.filter((t) => t.status === activeFilter);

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
          <Text style={styles.headerTitle}>My Trips</Text>
          <Text style={styles.headerSub}>{TRIPS.length} journeys so far</Text>

          {/* Stats */}
          <View style={styles.statsRow}>
            {[
              { label: 'Total', val: TRIPS.length, icon: '✈️' },
              { label: 'Upcoming', val: TRIPS.filter((t) => t.status === 'Upcoming').length, icon: '📅' },
              { label: 'Done', val: TRIPS.filter((t) => t.status === 'Completed').length, icon: '✅' },
            ].map((s) => (
              <View key={s.label} style={styles.statCard}>
                <Text style={styles.statIcon}>{s.icon}</Text>
                <Text style={styles.statVal}>{s.val}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterSection}>
          {(['All', 'Upcoming', 'Completed'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, activeFilter === f && styles.filterBtnActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trip Cards */}
        <View style={styles.tripsSection}>
          {filtered.map((trip) => {
            const sc = STATUS_COLORS[trip.status];
            return (
              <TouchableOpacity key={trip.id} style={styles.tripCard} activeOpacity={0.85}>
                <View style={[styles.tripHero, { backgroundColor: trip.color }]}>
                  <Text style={styles.tripEmoji}>{trip.emoji}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>{trip.status}</Text>
                  </View>
                </View>
                <View style={styles.tripInfo}>
                  <Text style={styles.tripName}>{trip.name}</Text>
                  <Text style={styles.tripDate}>📅 {trip.date}</Text>
                  <View style={styles.placesRow}>
                    {trip.places.map((p) => (
                      <View key={p} style={styles.placeTag}>
                        <Text style={styles.placeTagText}>📍 {p}</Text>
                      </View>
                    ))}
                  </View>
                  <TouchableOpacity style={styles.viewBtn} activeOpacity={0.8}>
                    <Text style={styles.viewBtnText}>View Details →</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* New Trip CTA */}
          <TouchableOpacity style={styles.newTripCard} activeOpacity={0.8}>
            <Text style={styles.newTripIcon}>+</Text>
            <Text style={styles.newTripTitle}>Plan a New Trip</Text>
            <Text style={styles.newTripDesc}>Discover destinations and start planning</Text>
          </TouchableOpacity>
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
  blob: { position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: '#00ABE4', opacity: 0.09 },
  backBtn: { marginBottom: 10 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 14, color: '#5A7FA8', marginTop: 3, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, backgroundColor: '#E9F1FA', borderRadius: 16, padding: 14, alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statVal: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  statLabel: { fontSize: 11, color: '#5A7FA8', fontWeight: '600', marginTop: 2 },
  filterSection: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 20 },
  filterBtn: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 50, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#CAE3F7' },
  filterBtnActive: { backgroundColor: '#00ABE4', borderColor: '#00ABE4' },
  filterText: { fontSize: 13, fontWeight: '700', color: '#8AABCC' },
  filterTextActive: { color: '#FFFFFF' },
  tripsSection: { padding: 20, gap: 16, paddingBottom: 40 },
  tripCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, overflow: 'hidden',
    shadowColor: '#03045E', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 7,
  },
  tripHero: { height: 130, alignItems: 'center', justifyContent: 'center' },
  tripEmoji: { fontSize: 56 },
  statusBadge: { position: 'absolute', top: 12, right: 12, borderRadius: 50, paddingHorizontal: 12, paddingVertical: 5 },
  statusText: { fontSize: 12, fontWeight: '800' },
  tripInfo: { padding: 18 },
  tripName: { fontSize: 18, fontWeight: '800', color: '#03045E', marginBottom: 5 },
  tripDate: { fontSize: 13, color: '#5A7FA8', marginBottom: 12 },
  placesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  placeTag: { backgroundColor: '#E9F1FA', borderRadius: 50, paddingHorizontal: 10, paddingVertical: 5 },
  placeTagText: { fontSize: 12, color: '#03045E', fontWeight: '600' },
  viewBtn: { backgroundColor: '#00ABE4', borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  viewBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  newTripCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 28, alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(0,171,228,0.25)', borderStyle: 'dashed',
  },
  newTripIcon: { fontSize: 36, color: '#00ABE4', fontWeight: '300', marginBottom: 10 },
  newTripTitle: { fontSize: 16, fontWeight: '800', color: '#03045E', marginBottom: 6 },
  newTripDesc: { fontSize: 13, color: '#5A7FA8', textAlign: 'center' },
});
