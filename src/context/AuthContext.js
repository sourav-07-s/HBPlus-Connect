
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { onAuthStateChanged, signOut } from 'firebase/auth';

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '../config/firebase';

import {
  DOMAIN_ERROR,
  ALLOWED_DOMAIN,
  isAllowedEmail,
} from '../config/domain';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(false); // domain + profile check in progress

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {

      if (!fbUser) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }

      setChecking(true);

      // STEP 1: Validate email domain
      const allowed = isAllowedEmail(
        fbUser.email,
        fbUser.emailVerified
      );

      if (!allowed) {
        console.error('DOMAIN REJECTED:', fbUser.email);

        setError(DOMAIN_ERROR);
        setUser(null);
        setRole(null);

        await signOut(auth);
        setChecking(false);
        setLoading(false);
        return;
      }

      try {
        // STEP 2: Read Firestore profile

        const ref = doc(db, 'users', fbUser.uid);

        const snap = await getDoc(ref);

        let profile;

        // STEP 3: Existing user
        if (snap.exists()) {
          profile = snap.data();

          await setDoc(
            ref,
            {
              lastLoginAt: serverTimestamp(),
            },
            { merge: true }
          );

        } else {
          // STEP 4: Create new user profile

          profile = {
            email: fbUser.email,
            name: fbUser.displayName || '',
            photoURL: fbUser.photoURL || '',
            role: 'user',
          };

          await setDoc(ref, {
            ...profile,
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        }

        // STEP 5: Complete login
        setError(null);
        setRole(profile.role || 'user');
        setUser(fbUser);

      } catch (e) {
        console.error(
          'FIRESTORE PROFILE ERROR:',
          e.code,
          e.message
        );

        setError(
          `Profile error: ${e.code || 'unknown'} - ${e.message}`
        );

        setUser(null);
        setRole(null);

        await signOut(auth);

      } finally {
        setChecking(false);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Logout
  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        checking,
        error,
        setError,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
