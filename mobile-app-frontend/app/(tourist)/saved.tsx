import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, Dimensions, Platform
} from 'react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const SAVED = [
  { id: 's1', name: 'Eiffel Tower', location: 'Paris, France', emoji: '🗼', category: 'Landmark', rating: 4.9, color: '#ADE8F4' },
  { id: 's2', name: 'Bali Rice Terraces', location: 'Ubud, Bali', emoji: '🌾', category: 'Nature', rating: 4.8, color: '#90E0EF' },
  { id: 's3', name: 'Santorini Caldera', location: 'Oia, Greece', emoji: '🌊', category: 'Scenic', rating: 4.7, color: '#CAF0F8' },
  { id: 's4', name: 'Kyoto Arashiyama', location: 'Kyoto, Japan', emoji: '⛩️', category: 'Culture', rating: 4.8, color: '#E9F1FA' },
  { id: 's5', name: 'Sahara Desert', location: 'Morocco', emoji: '🏜️', category: 'Nature', rating: 4.9, color: '#ADE8F4' },
];

export default function SavedScreen() {
  const router = useRouter();
  const [saved, setSaved] = useState(SAVED);

  const removeItem = (id: string) => setSaved((prev) => prev.filter((s) => s.id !== id));

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.blob} />
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Saved Places</Text>
          <Text style={styles.headerSub}>{saved.length} places bookmarked</Text>
        </View>

        {/* List */}
        <View style={styles.listSection}>
          {saved.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🗺️</Text>
              <Text style={styles.emptyTitle}>Nothing saved yet!</Text>
              <Text style={styles.emptyDesc}>Explore places and tap the heart to save them here.</Text>
              <TouchableOpacity style={styles.exploreBtn} onPress={() => router.replace('/(tabs)')}>
                <Text style={styles.exploreBtnText}>Start Exploring →</Text>
              </TouchableOpacity>
            </View>
          ) : (
            saved.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.savedCard}
                onPress={() => router.push('/(tabs)/explore')}
                activeOpacity={0.85}
              >
                <View style={[styles.cardImg, { backgroundColor: item.color }]}>
                  <Text style={styles.cardEmoji}>{item.emoji}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
                    <TouchableOpacity
                      style={styles.heartBtn}
                      onPress={() => removeItem(item.id)}
                    >
                      <Text style={styles.heartIcon}>❤️</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.cardLocation}>📍 {item.location}</Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.catTag}>
                      <Text style={styles.catTagText}>{item.category}</Text>
                    </View>
                    <Text style={styles.cardRating}>⭐ {item.rating}</Text>
                  </View>
                </View>
              </TouchableOpacity>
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
    elevation: 8, boxShadow: '0px 6px 20px rgba(3, 4, 94, 0.08)',
  },
  blob: { position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: '#00ABE4', opacity: 0.09 },
  backBtn: { marginBottom: 10 },
  backText: { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#03045E' },
  headerSub: { fontSize: 14, color: '#5A7FA8', marginTop: 3 },
  listSection: { padding: 20, gap: 14, paddingBottom: 40 },
  savedCard: {
    backgroundColor: '#FFFFFF', borderRadius: 22, overflow: 'hidden', flexDirection: 'row',
    elevation: 6, boxShadow: '0px 4px 14px rgba(3, 4, 94, 0.07)',
  },
  cardImg: { width: 110, alignItems: 'center', justifyContent: 'center' },
  cardEmoji: { fontSize: 40 },
  cardInfo: { flex: 1, padding: 14 },
  cardTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 5 },
  cardName: { fontSize: 15, fontWeight: '800', color: '#03045E', flex: 1, marginRight: 8 },
  heartBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  heartIcon: { fontSize: 14 },
  cardLocation: { fontSize: 12, color: '#5A7FA8', marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  catTag: { backgroundColor: 'rgba(0,171,228,0.12)', borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4 },
  catTagText: { fontSize: 11, color: '#00ABE4', fontWeight: '700' },
  cardRating: { fontSize: 13, fontWeight: '700', color: '#03045E' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: '#5A7FA8', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  exploreBtn: { backgroundColor: '#00ABE4', borderRadius: 14, paddingHorizontal: 24, paddingVertical: 13, elevation: 7, boxShadow: '0px 5px 12px rgba(0, 171, 228, 0.35)' },
  exploreBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
