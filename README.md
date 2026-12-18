# HB Plus Portal: Google login restricted to @hbplus.fit

One React Native codebase (Expo + React Native for Web) for Android, iOS and browser.
Auth: Google OAuth 2.0 via Firebase Auth. Data: Firestore (user profiles and roles).

## Setup
0. Requires **Node 24+** (Firebase 13).
1. `npm install`
2. Firebase console: create a project, enable **Authentication > Google**, create a **Firestore** database, paste `firestore.rules` into Rules.
3. Google Cloud Console (same project) > Credentials: create OAuth client IDs for **Web**, **Android**, **iOS**.
   Web client: add `http://localhost:8081` and your Netlify URL as authorized JavaScript origins and redirect URIs.
4. `cp .env.example .env` and fill in the values.
5. Run: `npm run web` | `npm run android` | `npm run ios`
   (Native Google sign-in needs a dev build: `npx expo run:android` / `run:ios`, not Expo Go.)

## Authentication flow
1. User taps **Login with Google**; Google returns an ID token.
2. The token is exchanged for a Firebase session (`signInWithCredential`).
3. `AuthContext` listens to auth state and checks the email domain.
4. Allowed: profile is loaded or created in `users/{uid}` (role `user`) and Dashboard opens.
   Rejected: user is signed out immediately and sees "Access restricted. Please login using your official domain email."
5. Sessions persist (IndexedDB on web, AsyncStorage on native). Tokens are managed by the Firebase SDK; nothing is hand-stored.

## How domain restriction works (defence in depth)
- **UI hint:** `hd=hbplus.fit` narrows Google's account picker. Not a security control.
- **Native pre-check:** on Android/iOS the Google ID token's email is checked before any Firebase session is created.
- **Client gate:** `isAllowedEmail()` requires a verified email ending exactly in `@hbplus.fit`.
- **Server gate:** `firestore.rules` rejects all reads and writes unless the token's email matches the domain. Outsiders get no data even if the client is bypassed.
- **Routes:** Dashboard is only mounted when a verified user exists, so `/dashboard` while logged out shows Login.
- **Roles:** `role` is `user` by default; rules stop users editing it. Promote an admin by editing `users/{uid}.role` in the Firebase console.

## Deploy to Netlify
Push to GitHub > Netlify "Import project". `netlify.toml` sets the build (`npx expo export -p web`, publish `dist`, SPA redirect). Add every `EXPO_PUBLIC_*` variable under Site settings > Environment variables, then add the Netlify URL to Firebase **Authorized domains** and the Google web client.


## Testing without an @hbplus.fit account
Temporarily set `EXPO_PUBLIC_ALLOWED_DOMAIN=gmail.com` in `.env` AND change `hbplus[.]fit` to `gmail[.]com` in the Firestore rules, publish them, test, then **revert both** before submitting.
