// Single source of truth for the allowed domain.
export const ALLOWED_DOMAIN = (process.env.EXPO_PUBLIC_ALLOWED_DOMAIN || 'hbplus.fit').trim().toLowerCase();

export const DOMAIN_ERROR =
  'Access restricted. Please login using your official domain email.';

// Exact-domain match: "@hbplus.fit" must be the END of the address, so
// "hbplus.fit@gmail.com" and "a@hbplus.fit.evil.com" are rejected.
export const isAllowedEmail = (email, verified = false) =>
  typeof email === 'string' &&
  verified === true &&
  email.trim().toLowerCase().endsWith('@' + ALLOWED_DOMAIN);

// Reads the claims of a Google ID token WITHOUT verifying the signature.
// Only used as an early UX gate (to avoid creating a Firebase account for
// outsiders). The real checks are AuthContext + Firestore rules.
export function readIdTokenClaims(idToken) {
  try {
    const part = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(part).split('').map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}
