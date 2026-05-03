import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';

const DUMMY_CHATS = [
  { id: '1', name: 'Sarah M.', lastMsg: 'Is the city tour available tomorrow?', time: '10:30 AM', unread: 2 },
  { id: '2', name: 'James K.', lastMsg: 'Thanks for the great desert trek!', time: 'Yesterday', unread: 0 },
  { id: '3', name: 'Priya S.', lastMsg: 'Can I get a discount for a group of 5?', time: '2 days ago', unread: 0 },
];

export default function MessagesScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E9F1FA" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={DUMMY_CHATS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.chatItem}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={styles.chatInfo}>
              <View style={styles.chatHeader}>
                <Text style={styles.chatName}>{item.name}</Text>
                <Text style={styles.chatTime}>{item.time}</Text>
              </View>
              <Text style={styles.lastMsg} numberOfLines={1}>{item.lastMsg}</Text>
            </View>
            {item.unread > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.emptyText}>No messages yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E9F1FA' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', gap: 20 },
  backText: { color: '#00ABE4', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#03045E' },
  list: { padding: 15 },
  chatItem: { backgroundColor: '#FFF', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#00ABE4', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  chatInfo: { flex: 1, marginLeft: 15 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  chatName: { fontSize: 16, fontWeight: '700', color: '#03045E' },
  chatTime: { fontSize: 12, color: '#8AABCC' },
  lastMsg: { fontSize: 13, color: '#5A7FA8' },
  unreadBadge: { backgroundColor: '#ef4444', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginLeft: 10, paddingHorizontal: 6 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#5A7FA8' }
});
