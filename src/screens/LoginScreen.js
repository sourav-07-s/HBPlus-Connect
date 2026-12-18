import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { ALLOWED_DOMAIN } from '../config/domain';
import { useAuth } from '../context/AuthContext';
import useGoogleSignIn from '../hooks/useGoogleSignIn';

export default function LoginScreen() {
  const { error, setError, checking } = useAuth();
  const { signIn, busy, ready } = useGoogleSignIn({ onError: setError });
  const working = busy || checking;

  const onPress = () => {
    setError(null);
    signIn();
  };

  return (
    <View style={s.page}>
      <View style={s.card}>
        <View style={s.logo}><Text style={s.logoText}>HB+</Text></View>
        <Text style={s.title}>Sign in to HB Plus</Text>
        <Text style={s.sub}>Use your @{ALLOWED_DOMAIN} Google account.</Text>

        {error ? <View style={s.error} accessibilityRole="alert"><Text style={s.errorText}>{error}</Text></View> : null}

        <Pressable style={[s.btn, (!ready || working) && s.btnOff]} disabled={!ready || working} onPress={onPress}>
          {working ? <ActivityIndicator color="#1F3A5F" /> : <Text style={s.g}>G</Text>}
          <Text style={s.btnText}>{working ? 'Signing in…' : 'Login with Google'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#EEF2F6', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 16, padding: 32, borderWidth: 1, borderColor: '#D9E1EA' },
  logo: { width: 52, height: 52, borderRadius: 12, backgroundColor: '#1F3A5F', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  title: { fontSize: 24, fontWeight: '700', color: '#14263D' },
  sub: { fontSize: 15, color: '#5B6B7F', marginTop: 6, marginBottom: 24 },
  error: { backgroundColor: '#FDECEC', borderColor: '#F3B8B8', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { color: '#A12626', fontSize: 14, lineHeight: 20 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 48, borderRadius: 10, borderWidth: 1, borderColor: '#C3CEDA', backgroundColor: '#fff' },
  btnOff: { opacity: 0.6 },
  g: { fontWeight: '800', fontSize: 18, color: '#DB4437' },
  btnText: { fontSize: 16, fontWeight: '600', color: '#14263D' },
});
