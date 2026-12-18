import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../config/firebase';
import { ALLOWED_DOMAIN } from '../config/domain';

// Web: Firebase popup flow. No redirect-URI setup needed beyond Firebase "Authorized domains".
export default function useGoogleSignIn({ onError }) {
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      // hd = UI hint only (filters the account picker). Real enforcement is in AuthContext + Firestore rules.
      provider.setCustomParameters({ prompt: 'select_account', hd: ALLOWED_DOMAIN });
      await signInWithPopup(auth, provider);
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') {
        console.error('GOOGLE LOGIN ERROR:', e.code, e.message);
        onError('Google sign-in failed. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  return { signIn, busy, ready: true };
}
