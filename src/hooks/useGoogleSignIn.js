import { useEffect, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../config/firebase';
import { ALLOWED_DOMAIN, DOMAIN_ERROR, isAllowedEmail, readIdTokenClaims } from '../config/domain';

WebBrowser.maybeCompleteAuthSession();

// Native (Android / iOS): Google ID-token flow via expo-auth-session.
export default function useGoogleSignIn({ onError }) {
  const [busy, setBusy] = useState(false);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    extraParams: { prompt: 'select_account', hd: ALLOWED_DOMAIN },
  });

  useEffect(() => {
    if (!response) return;
    if (response.type === 'success') {
      const idToken = response.params.id_token;
      const claims = readIdTokenClaims(idToken);
      // Early gate: never create a Firebase session for an outside domain.
      if (!claims || !isAllowedEmail(claims.email, claims.email_verified === true || claims.email_verified === 'true')) {
        onError(DOMAIN_ERROR);
        return;
      }
      setBusy(true);
      signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
        .catch((e) => {
          console.error('GOOGLE LOGIN ERROR:', e.code, e.message);
          onError('Google sign-in failed. Please try again.');
        })
        .finally(() => setBusy(false));
    } else if (response.type === 'error') {
      console.error('GOOGLE AUTH RESPONSE ERROR:', response);
      onError('Google sign-in failed. Please try again.');
    }
  }, [response]);

  return { signIn: () => promptAsync(), busy, ready: !!request };
}
