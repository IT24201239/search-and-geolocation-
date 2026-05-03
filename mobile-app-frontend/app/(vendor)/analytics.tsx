import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';

export default function AnalyticsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>VIEWS</Text>
            <Text style={styles.summaryVal}>1,240</Text>
            <Text style={styles.summaryTrend}>+12% this week</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#dcfce7' }]}>
            <Text style={[styles.summaryLabel, { color: '#16a34a' }]}>CONVERSION</Text>
            <Text style={[styles.summaryVal, { color: '#16a34a' }]}>4.2%</Text>
            <Text style={[styles.summaryTrend, { color: '#22c55e' }]}>+0.5% vs avg</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Engagement</Text>
        <View style={styles.chartPlaceholder}>
          <Text style={styles.placeholderText}>[ Performance Chart Area ]</Text>
          <View style={styles.barsRow}>
            {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
              <View key={i} style={[styles.bar, { height: h }]} />
            ))}
          </View>
          <View style={styles.daysRow}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Text key={`${d}-${i}`} style={styles.dayText}>{d}</Text>)}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Popular Services</Text>
        {[
          { name: 'City Guided Tour', bookings: 45, revenue: '$2,250' },
          { name: 'Desert Safari', bookings: 28, revenue: '$3,360' },
          { name: 'Foodie Night', bookings: 12, revenue: '$660' },
        ].map((s) => (
          <View key={s.name} style={styles.popularItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.popularName}>{s.name}</Text>
              <Text style={styles.popularBookings}>{s.bookings} bookings</Text>
            </View>
            <Text style={styles.popularRevenue}>{s.revenue}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 20 },
  backText: { color: '#00ABE4', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  scroll: { padding: 20 },
  summaryRow: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  summaryCard: { flex: 1, backgroundColor: '#FFF', padding: 15, borderRadius: 20, elevation: 3 },
  summaryLabel: { fontSize: 10, fontWeight: '800', color: '#00ABE4', letterSpacing: 1 },
  summaryVal: { fontSize: 24, fontWeight: '800', color: '#03045E', marginVertical: 4 },
  summaryTrend: { fontSize: 11, color: '#22c55e', fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#03045E', marginBottom: 15 },
  chartPlaceholder: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 25, elevation: 3, alignItems: 'center' },
  placeholderText: { fontSize: 12, color: '#8AABCC', marginBottom: 20 },
  barsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, height: 100 },
  bar: { width: 12, backgroundColor: '#00ABE4', borderRadius: 6 },
  daysRow: { flexDirection: 'row', gap: 16, marginTop: 10 },
  dayText: { fontSize: 10, color: '#8AABCC', fontWeight: '700' },
  popularItem: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  popularName: { fontSize: 15, fontWeight: '700', color: '#03045E' },
  popularBookings: { fontSize: 12, color: '#5A7FA8', marginTop: 2 },
  popularRevenue: { fontSize: 16, fontWeight: '800', color: '#00ABE4' }
});
