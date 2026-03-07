# HBPlus — Complete Setup & Run Guide

---

## ✅ Requirements Checklist

| Requirement | Status | File |
|---|---|---|
| Google OAuth 2.0 Login | ✅ | `src/utils/firebase.js` |
| Email domain validation | ✅ | `src/utils/domainValidator.js` |
| Allow only @hbplus.fit | ✅ | `app.json → extra.ALLOWED_DOMAIN` |
| Block all other domains | ✅ | `src/context/AuthContext.js` |
| Protected Dashboard route | ✅ | `src/components/ProtectedRoute.js` |
| Logout functionality | ✅ | `src/screens/DashboardScreen.js` |
| Loading state during auth | ✅ | `src/screens/LoginScreen.js` |
| Error handling & messages | ✅ | `src/context/AuthContext.js` |
| Role-based access (Admin/User) | ✅ | `src/utils/firebase.js + DashboardScreen` |
| Store user data in database | ✅ | Firestore via `upsertUserInDB()` |
| React Native (Mobile + Web) | ✅ | Single codebase, Expo SDK 51 |
| Clean folder structure | ✅ | `src/screens`, `context`, `utils`, etc. |

---

## 📁 Project Structure

```
hbplus-auth/
├── App.js                          ← Root component
├── index.js                        ← Expo entry
├── app.json                        ← Config & env variables  ← EDIT THIS
├── package.json
├── babel.config.js
├── metro.config.js
├── assets/                         ← App icons (placeholders included)
└── src/
    ├── context/
    │   └── AuthContext.js          ← Auth state, login/logout
    ├── navigation/
    │   └── AppNavigator.js         ← Routes + initial screen logic
    ├── screens/
    │   ├── LoginScreen.js          ← Google SSO page
    │   └── DashboardScreen.js      ← Protected dashboard
    ├── components/
    │   └── ProtectedRoute.js       ← Redirect guard
    └── utils/
        ├── firebase.js             ← Firebase init + Firestore helpers
        └── domainValidator.js      ← Domain check logic
```

---

## 🚀 Step-by-Step Setup

### STEP 1 — Install Node.js

Download from https://nodejs.org and install **v18 or higher**.

Verify:
```bash
node --version   # should show v18+
npm --version
```

---

### STEP 2 — Install Expo CLI

```bash
npm install -g expo-cli
```

---

### STEP 3 — Install Project Dependencies

Open your terminal, navigate to the project folder, and run:

```bash
cd hbplus-auth
npm install
```

This installs: React Native, Firebase, React Navigation, Expo packages, etc.

---

### STEP 4 — Create a Firebase Project

1. Go to https://console.firebase.google.com
2. Click **"Add project"** → give it a name (e.g. `hbplus-auth`) → Continue
3. Disable Google Analytics (optional) → **Create project**

#### 4a. Enable Google Sign-In
- Left sidebar → **Authentication** → **Get started**
- Click **Google** → Toggle **Enable** → Enter your email as support email → **Save**

#### 4b. Create Firestore Database
- Left sidebar → **Firestore Database** → **Create database**
- Choose **"Start in test mode"** → Select a region → **Done**

#### 4c. Register your Web App & get credentials
- Left sidebar → ⚙️ **Project Settings** (gear icon)
- Scroll to **"Your apps"** → click **`</>`** (Web icon) → Register app
- App nickname: `hbplus-web` → click **Register app**
- You'll see the `firebaseConfig` object — **keep this page open**

---

### STEP 5 — Fill in app.json

Open `app.json` and replace the placeholder values in the `"extra"` section:

```json
"extra": {
  "ALLOWED_DOMAIN": "hbplus.fit",
  "ADMIN_EMAIL": "youremail@hbplus.fit",

  "FIREBASE_API_KEY": "AIzaSyXXXXXXXXXXXXXXXXXX",
  "FIREBASE_AUTH_DOMAIN": "your-project-id.firebaseapp.com",
  "FIREBASE_PROJECT_ID": "your-project-id",
  "FIREBASE_STORAGE_BUCKET": "your-project-id.appspot.com",
  "FIREBASE_MESSAGING_SENDER_ID": "123456789012",
  "FIREBASE_APP_ID": "1:123456789012:web:abcdef123456",

  "GOOGLE_CLIENT_ID_WEB": "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com"
}
```

Where to find each value:
- `FIREBASE_API_KEY` → `apiKey` in the Firebase config block
- `FIREBASE_AUTH_DOMAIN` → `authDomain`
- `FIREBASE_PROJECT_ID` → `projectId`
- `FIREBASE_STORAGE_BUCKET` → `storageBucket`
- `FIREBASE_MESSAGING_SENDER_ID` → `messagingSenderId`
- `FIREBASE_APP_ID` → `appId`
- `GOOGLE_CLIENT_ID_WEB` → see Step 6 below
- `ADMIN_EMAIL` → set to any @hbplus.fit email that should have admin role

---

### STEP 6 — Get Google OAuth Client ID (for Web)

Firebase automatically creates an OAuth client in Google Cloud Console.

1. Go to https://console.cloud.google.com
2. Make sure your Firebase project is selected (top dropdown)
3. Left menu → **APIs & Services** → **Credentials**
4. Under **OAuth 2.0 Client IDs**, find the one named **"Web client (auto created by Google Service)"**
5. Click it → copy the **Client ID** (ends in `.apps.googleusercontent.com`)
6. Paste it as `GOOGLE_CLIENT_ID_WEB` in `app.json`

#### Also add authorized redirect URIs:
On the same OAuth client page, under **Authorized redirect URIs**, add:
```
https://your-project-id.firebaseapp.com/__/auth/handler
http://localhost:19006
http://localhost:8081
```

---

### STEP 7 — Add Authorized Domain in Firebase

1. Firebase Console → **Authentication** → **Settings** tab
2. Under **Authorized domains**, click **Add domain**
3. Add: `localhost`

---

### STEP 8 — Run the App

#### 🌐 Web (Recommended — Easiest):
```bash
npx expo start --web
```
Opens at → http://localhost:8081

#### 📱 Android (needs Android Studio + emulator running):
```bash
npx expo start --android
```

#### 🍎 iOS (macOS only + Xcode installed):
```bash
npx expo start --ios
```

#### 📱 Physical device (iOS or Android):
```bash
npx expo start
```
Install the **Expo Go** app on your phone → scan the QR code shown in terminal.

---

## 🔐 How Authentication Works (Flow)

```
[User taps "Continue with Google"]
         ↓
[Google OAuth popup opens]
         ↓
[User selects their Google account]
         ↓
[Firebase returns user: email, uid, name, photo]
         ↓
         ┌─────────────────────────────────┐
         │   domainValidator.js checks:    │
         │   email.split('@')[1]           │
         │   === 'hbplus.fit' ?            │
         └─────────────────────────────────┘
              ↓ YES              ↓ NO
         ┌─────────┐      ┌──────────────────────────────┐
         │ Allowed │      │ auth.signOut() called         │
         └─────────┘      │ Error shown:                 │
              ↓           │ "Access restricted. Please   │
    Upsert Firestore      │ login using your official    │
    users/{uid} doc       │ domain email (@hbplus.fit)"  │
              ↓           └──────────────────────────────┘
    Set auth context
              ↓
    Navigate → Dashboard
```

---

## 🛡 Route Protection

- **AppNavigator**: sets `initialRouteName` to `Dashboard` if logged in, `Login` if not
- **ProtectedRoute**: wraps Dashboard — if no session, redirects to Login
- **Direct URL access**: navigating to `/Dashboard` without login → redirected to Login
- **Token storage**: handled by Firebase SDK (browser IndexedDB on web, Keychain on iOS, Keystore on Android)

---

## 👥 Role System

| Role | How assigned | Extra UI |
|---|---|---|
| `user` | All new logins by default | Standard dashboard |
| `admin` | Email matches `ADMIN_EMAIL` in app.json | Admin Panel section |

Role is stored in Firestore at `users/{uid}.role` and re-checked on every app start.

---

## ❓ Troubleshooting

| Error | Fix |
|---|---|
| `auth/unauthorized-domain` | Add `localhost` to Firebase Auth → Authorized Domains |
| `auth/invalid-api-key` | Double-check `FIREBASE_API_KEY` in `app.json` |
| `auth/popup-blocked` | Allow popups for localhost in your browser |
| `Cannot find module 'expo-constants'` | Run `npm install` again |
| White screen on web | Run `npx expo start --web --clear` |
| Firebase config not loading | Make sure you saved `app.json` and restarted expo |

---

## 🎯 Quick Test Without Firebase

Open `hbplus-auth-demo.html` directly in any browser — no setup needed.
It simulates all three login scenarios with full UI:
- ✅ Allowed domain login (`@hbplus.fit`)
- ✗ Blocked domain error (`@gmail.com`)
- ★ Admin login with admin panel
