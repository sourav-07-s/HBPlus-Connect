# Implementation documentation

## 1. Decisions
| Choice | Why |
|---|---|
| Expo + React Native for Web | One codebase for Android, iOS, web; easy `expo export` for Netlify |
| Firebase Auth + Firestore | Handles Google OAuth tokens, sessions and security rules without a custom backend |
| `expo-auth-session` | Same Google ID-token flow on all platforms |
| Conditional navigator | Protected routes by construction: no user, no Dashboard screen |

## 2. Folder structure
```
App.js                      entry: AuthProvider + Navigation
src/config/domain.js        allowed domain, error text, isAllowedEmail()
src/config/firebase.js      Firebase init (per-platform persistence)
src/context/AuthContext.js  auth state, domain gate, profile/role, logout
src/navigation/index.js     loading spinner, protected stack, web deep links
src/screens/LoginScreen.js  Google button, loading and error states
src/screens/DashboardScreen.js  profile, role badge, admin member list
firestore.rules             server-side domain + role enforcement
netlify.toml                build and SPA redirect
```

## 3. Build steps
1. Scaffold Expo app, add react-native-web, react-navigation, firebase.
2. Configure Firebase and Google OAuth client IDs; store config in `.env`.
3. Write `domain.js` (exact-suffix check, verified email required).
4. Write `AuthContext`: `onAuthStateChanged` > domain check > sign out if rejected > upsert `users/{uid}`.
5. Build Login (loading and error states) and Dashboard (logout, role badge, admin list).
6. Wire the navigator so screens depend on auth state.
7. Write Firestore rules; test with a non-domain account.
8. Export web build and deploy to Netlify.

## 4. Test cases
| Case | Expected |
|---|---|
| example@hbplus.fit | Login succeeds, Dashboard shown |
| example@gmail.com | Signed out, error: "Access restricted. Please login using your official domain email." |
| Open `/dashboard` logged out | Login screen |
| Refresh while logged in | Session restored |
| Logout | Returns to Login |
| User edits own `role` via API | Denied by rules |

## 5. Security notes
Client checks are for UX; Firestore rules are the real enforcement. Never store secrets in `EXPO_PUBLIC_*` (these are public identifiers, not secrets). Use HTTPS in production. For stricter blocking at account creation, use Firebase Auth blocking functions (requires Identity Platform).
