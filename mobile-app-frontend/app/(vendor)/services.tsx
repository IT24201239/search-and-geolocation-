import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, TextInput, Modal, ScrollView,
  StatusBar, Image
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { API } from '@/constants/api';

const CATEGORIES = ['Tour', 'Transport', 'Accommodation', 'Food', 'Adventure', 'Cultural', 'Other'];

export default function VendorServicesScreen() {
  const router = useRouter();
  const [services, setServices]         = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditing]    = useState<any>(null);
  const [submitting, setSubmitting]     = useState(false);

  // Form state
  const [name, setName]               = useState('');
  const [description, setDesc]        = useState('');
  const [price, setPrice]             = useState('');
  const [duration, setDuration]       = useState('');
  const [category, setCategory]       = useState('');
  const [maxSlots, setMaxSlots]       = useState('10');
  const [tags, setTags]               = useState('');
  const [images, setImages]           = useState<string[]>([]);

  useEffect(() => { fetchServices(); }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const meRes = await fetch(`${API}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (meRes.ok) {
        const me = await meRes.json();
        const res = await fetch(`${API}/api/services?vendorId=${me._id}`);
        const data = await res.json();
        if (Array.isArray(data)) setServices(data);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAdd = () => {
    setEditing(null);
    setName(''); setDesc(''); setPrice(''); setDuration('');
    setCategory(''); setMaxSlots('10'); setTags('');
    setImages([]);
    setModalVisible(true);
  };

  const openEdit = (svc: any) => {
    setEditing(svc);
    setName(svc.name || '');
    setDesc(svc.description || '');
    setPrice(String(svc.price || ''));
    setDuration(svc.duration || '');
    setCategory(svc.category || '');
    setMaxSlots(String(svc.maxSlots || 10));
    setTags((svc.tags || []).join(', '));
    setImages(svc.images || []);
    setModalVisible(true);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      base64: true,
      quality: 0.5,
    });

    if (!result.canceled) {
      const newImages = result.assets.map(a => `data:image/jpeg;base64,${a.base64}`);
      setImages([...images, ...newImages]);
    }
  };

  const handleSave = async () => {
    if (!name || !price) { Alert.alert('Error', 'Name and Price are required'); return; }
    setSubmitting(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const body = {
        name, description, price: parseFloat(price),
        duration, category,
        maxSlots: parseInt(maxSlots) || 10,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        images
      };
      const url    = editingService ? `${API}/api/services/${editingService._id}` : `${API}/api/services`;
      const method = editingService ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      if (res.ok) {
        fetchServices();
        setModalVisible(false);
      } else {
        const err = await res.json();
        Alert.alert('Error', err.message || 'Could not save service');
      }
    } catch (err) { console.error(err); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete', 'Delete this service?', [
      { text: 'Cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const token = await AsyncStorage.getItem('token');
        await fetch(`${API}/api/services/${id}`, {
          method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
        });
        setServices(services.filter(s => s._id !== id));
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Services</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#00ABE4" style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={services}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyIcon}>🛍️</Text>
              <Text style={styles.emptyText}>No services yet. Add your first service!</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  {item.category ? <Text style={styles.cardCategory}>{item.category}</Text> : null}
                </View>
                <View style={[styles.approvedBadge, { backgroundColor: item.approved ? '#dcfce7' : '#fef3c7' }]}>
                  <Text style={[styles.approvedText, { color: item.approved ? '#16a34a' : '#d97706' }]}>
                    {item.approved ? '✅ Approved' : '⏳ Pending'}
                  </Text>
                </View>
              </View>

              <Text style={styles.cardPrice}>${item.price}</Text>
              {item.description ? <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text> : null}

              <View style={styles.cardMeta}>
                {item.duration  && <Text style={styles.metaTag}>⏱ {item.duration}</Text>}
                {item.maxSlots  && <Text style={styles.metaTag}>👥 {item.maxSlots} slots</Text>}
              </View>

              {item.tags?.length > 0 && (
                <View style={styles.tagsRow}>
                  {item.tags.map((t: string) => (
                    <View key={t} style={styles.tag}><Text style={styles.tagText}>{t}</Text></View>
                  ))}
                </View>
              )}

              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(item)}>
                  <Text style={styles.editBtnText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item._id)}>
                  <Text style={styles.deleteBtnText}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editingService ? 'Edit Service' : 'Add New Service'}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>

              <Text style={styles.fieldLabel}>SERVICE NAME *</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Guided City Tour" placeholderTextColor="#8AABCC" />

              <Text style={styles.fieldLabel}>PRICE ($) *</Text>
              <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="e.g. 50" keyboardType="numeric" placeholderTextColor="#8AABCC" />

              <Text style={styles.fieldLabel}>CATEGORY</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {CATEGORIES.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.catChip, category === c && styles.catChipActive]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[styles.catChipText, category === c && { color: '#FFF' }]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.fieldLabel}>DURATION</Text>
              <TextInput style={styles.input} value={duration} onChangeText={setDuration} placeholder="e.g. 3 hours, Full day" placeholderTextColor="#8AABCC" />

              <Text style={styles.fieldLabel}>MAX SLOTS PER DAY</Text>
              <TextInput style={styles.input} value={maxSlots} onChangeText={setMaxSlots} placeholder="10" keyboardType="numeric" placeholderTextColor="#8AABCC" />

              <Text style={styles.fieldLabel}>TAGS (comma separated)</Text>
              <TextInput style={styles.input} value={tags} onChangeText={setTags} placeholder="e.g. beach, family, adventure" placeholderTextColor="#8AABCC" />

              <Text style={styles.fieldLabel}>IMAGES</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {images.map((img, i) => (
                  <View key={i} style={{ position: 'relative', marginRight: 10 }}>
                    <Image source={{ uri: img }} style={{ width: 80, height: 80, borderRadius: 10 }} />
                    <TouchableOpacity 
                      style={{ position: 'absolute', top: -5, right: -5, backgroundColor: '#ef4444', borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}
                      onPress={() => setImages(images.filter((_, idx) => idx !== i))}
                    >
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity style={{ width: 80, height: 80, borderRadius: 10, backgroundColor: '#E9F1FA', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#CAE3F7', borderStyle: 'dashed' }} onPress={pickImage}>
                  <Text style={{ fontSize: 24, color: '#00ABE4' }}>+</Text>
                </TouchableOpacity>
              </ScrollView>

              <Text style={styles.fieldLabel}>DESCRIPTION</Text>
              <TextInput
                style={[styles.input, { height: 90 }]}
                value={description} onChangeText={setDesc}
                placeholder="Describe what you offer..."
                multiline placeholderTextColor="#8AABCC"
              />

              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} disabled={submitting}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.saveBtn, submitting && { opacity: 0.6 }]} onPress={handleSave} disabled={submitting}>
                  <Text style={styles.saveBtnText}>{submitting ? 'Saving...' : (editingService ? 'Update' : 'Add Service')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#E9F1FA' },
  header:         { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backText:       { color: '#00ABE4', fontSize: 15, fontWeight: '600' },
  headerTitle:    { fontSize: 20, fontWeight: '800', color: '#03045E' },
  addBtn:         { backgroundColor: '#00ABE4', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  addBtnText:     { color: '#FFF', fontWeight: '800', fontSize: 13 },
  list:           { padding: 16 },
  card:           { backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 14, elevation: 3 },
  cardTop:        { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 6 },
  cardName:       { fontSize: 17, fontWeight: '800', color: '#03045E' },
  cardCategory:   { fontSize: 11, color: '#00ABE4', fontWeight: '700', marginTop: 2 },
  approvedBadge:  { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  approvedText:   { fontSize: 10, fontWeight: '800' },
  cardPrice:      { fontSize: 22, fontWeight: '800', color: '#00ABE4', marginBottom: 6 },
  cardDesc:       { fontSize: 13, color: '#5A7FA8', lineHeight: 18, marginBottom: 10 },
  cardMeta:       { flexDirection: 'row', gap: 10, marginBottom: 8 },
  metaTag:        { fontSize: 12, color: '#8AABCC', fontWeight: '600' },
  tagsRow:        { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tag:            { backgroundColor: '#E9F1FA', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  tagText:        { fontSize: 11, color: '#5A7FA8', fontWeight: '600' },
  cardActions:    { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: '#E9F1FA', paddingTop: 12 },
  editBtn:        { flex: 1, backgroundColor: '#E9F1FA', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  editBtnText:    { fontSize: 13, fontWeight: '700', color: '#03045E' },
  deleteBtn:      { flex: 1, backgroundColor: '#fee2e2', paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  deleteBtnText:  { fontSize: 13, fontWeight: '700', color: '#ef4444' },
  emptyWrap:      { alignItems: 'center', marginTop: 80 },
  emptyIcon:      { fontSize: 60, marginBottom: 16 },
  emptyText:      { fontSize: 15, color: '#5A7FA8', textAlign: 'center' },
  overlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard:      { backgroundColor: '#FFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: '90%' },
  modalTitle:     { fontSize: 20, fontWeight: '800', color: '#03045E', marginBottom: 20, textAlign: 'center' },
  fieldLabel:     { fontSize: 10, fontWeight: '800', color: '#00ABE4', letterSpacing: 0.5, marginBottom: 6, marginTop: 8 },
  input:          { backgroundColor: '#E9F1FA', borderRadius: 12, padding: 13, marginBottom: 4, color: '#03045E', fontSize: 14 },
  catChip:        { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: '#E9F1FA', marginRight: 8 },
  catChipActive:  { backgroundColor: '#00ABE4' },
  catChipText:    { fontSize: 12, fontWeight: '700', color: '#5A7FA8' },
  modalBtns:      { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 8 },
  cancelBtn:      { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#CAE3F7', alignItems: 'center' },
  cancelBtnText:  { color: '#5A7FA8', fontWeight: '700' },
  saveBtn:        { flex: 1, padding: 14, borderRadius: 14, backgroundColor: '#00ABE4', alignItems: 'center' },
  saveBtnText:    { color: '#FFF', fontWeight: '800' },
});
