import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen() {
  const { user, role, logout } = useAuth();
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (role !== 'admin') return;
    getDocs(collection(db, 'users')).then((q) => setMembers(q.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, [role]);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.wrap}>
      <View style={s.header}>
        <Text style={s.h1}>Dashboard</Text>
        <Pressable style={s.out} onPress={logout}><Text style={s.outText}>Log out</Text></Pressable>
      </View>

      <View style={s.card}>
        {user.photoURL ? <Image source={{ uri: user.photoURL }} style={s.avatar} /> : <View style={s.avatar} />}
        <View style={{ flexShrink: 1 }}>
          <Text style={s.name}>Welcome, {user.displayName}</Text>
          <Text style={s.email}>{user.email}</Text>
        </View>
        <View style={[s.badge, role === 'admin' && s.badgeAdmin]}><Text style={s.badgeText}>{role}</Text></View>
      </View>

      {role === 'admin' && (
        <View style={s.card2}>
          <Text style={s.h2}>Team members ({members.length})</Text>
          {members.map((m) => (
            <View key={m.id} style={s.row}>
              <Text style={s.rowMain}>{m.name || m.email}</Text>
              <Text style={s.rowSub}>{m.role}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF2F6' },
  wrap: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 16 },
  h1: { fontSize: 26, fontWeight: '700', color: '#14263D' },
  out: { paddingHorizontal: 16, height: 40, justifyContent: 'center', borderRadius: 10, backgroundColor: '#1F3A5F' },
  outText: { color: '#fff', fontWeight: '600' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#D9E1EA', flexWrap: 'wrap' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#D9E1EA' },
  name: { fontSize: 18, fontWeight: '600', color: '#14263D' },
  email: { fontSize: 14, color: '#5B6B7F', marginTop: 2 },
  badge: { marginLeft: 'auto', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, backgroundColor: '#E3EAF2' },
  badgeAdmin: { backgroundColor: '#FFE9B8' },
  badgeText: { fontWeight: '600', color: '#14263D' },
  card2: { marginTop: 16, backgroundColor: '#fff', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#D9E1EA' },
  h2: { fontSize: 17, fontWeight: '700', color: '#14263D', marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#EEF2F6' },
  rowMain: { color: '#14263D' },
  rowSub: { color: '#5B6B7F' },
});
