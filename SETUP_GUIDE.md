# HBPlus — Complete Setup & Run Guide

---

## ✅ Requirements Checklist

| Requirement | Status | File |
|---|---|---|
| Google OAuth 2.0 Login | ✅ | `src/utils/firebase.js` |
| Email domain validation | ✅ | `src/utils/domainValidator.js` |
| Allow only @hbplus.fit | ✅ | `app.config.js → ALLOWED_DOMAIN` |
| Block all other domains | ✅ | `src/context/AuthContext.js` |
| Protected Dashboard route | ✅ | `src/components/ProtectedRoute.js` |
| Logout functionality | ✅ | `src/screens/DashboardScreen.js` |
| Loading state during auth | ✅ | `src/screens/LoginScreen.js` |
| Error handling & messages | ✅ | `src/context/AuthContext.js` |
| Role-based access (Admin/User) | ✅ | `src/utils/firebase.js + DashboardScreen` |
| Store user data in database | ✅ | Firestore via `upsertUserInDB()` |
| React Native (Mobile + Web) | ✅ | Single codebase, Expo SDK 54 |
| Clean folder structure | ✅ | `src/screens`, `context`, `utils`, etc. |
| Deployed on Netlify | ✅ | [hb-fit.netlify.app](https://hb-fit.netlify.app) |

---

## 📁 Project Structure

```
hbplus-auth/
├── App.js                          ← Root component
├── index.js                        ← Expo entry
├── app.config.js                   ← Config & env variables ← EDIT THIS
├── package.json
├── babel.config.js
├── metro.config.js
├── web/
│   └── index.html                  ← Custom web entry point
├── assets/                         ← App icons & favicon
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

```bash
git clone https://github.com/pegasus-x/hb-fit.git
cd hb-fit
npm install
```

---

### STEP 4 — Create Environment Variables

Create a `.env` file in the project root:

```env
ALLOWED_DOMAIN=hbplus.fit
ADMIN_EMAIL=admin@hbplus.fit
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
GOOGLE_CLIENT_ID_WEB=your_web_client_id.apps.googleusercontent.com
```

> ⚠️ Never commit `.env` to version control. It is listed in `.gitignore`.

---

### STEP 5 — Create a Firebase Project

1. Go to https://console.firebase.google.com
2. Click **"Add project"** → give it a name → Continue
3. Disable Google Analytics (optional) → **Create project**

#### 5a. Enable Google Sign-In
- Left sidebar → **Authentication** → **Get started**
- Click **Google** → Toggle **Enable** → Enter your support email → **Save**

#### 5b. Create Firestore Database
- Left sidebar → **Firestore Database** → **Create database**
- Choose **"Start in test mode"** → Select a region → **Done**

#### 5c. Register your Web App & get credentials
- Left sidebar → ⚙️ **Project Settings** (gear icon)
- Scroll to **"Your apps"** → click **`</>`** (Web icon) → Register app
- App nickname: `hbplus-web` → click **Register app**
- Copy the `firebaseConfig` values into your `.env` file

---

### STEP 6 — Get Google OAuth Client ID

1. Go to https://console.cloud.google.com
2. Make sure your Firebase project is selected (top dropdown)
3. Left menu → **APIs & Services** → **Credentials**
4. Under **OAuth 2.0 Client IDs**, find **"Web client (auto created by Google Service)"**
5. Click it → copy the **Client ID** → paste as `GOOGLE_CLIENT_ID_WEB` in `.env`

#### Add Authorized JavaScript Origins:
```
http://localhost:8081
http://localhost:19006
https://your-app.netlify.app
```

#### Add Authorized Redirect URIs:
```
https://your-project-id.firebaseapp.com/__/auth/handler
http://localhost:8081
http://localhost:19006
https://your-app.netlify.app
https://your-app.netlify.app/__/auth/handler
https://auth.expo.io/@anonymous/hbplus
```

---

### STEP 7 — Add Authorized Domains in Firebase

1. Firebase Console → **Authentication** → **Settings** tab
2. Under **Authorized domains** → **Add domain**
3. Add: `localhost` and `your-app.netlify.app`

---

### STEP 8 — Run the App

#### 🌐 Web (Recommended):
```bash
npx expo start --web
```
Opens at → http://localhost:8081

#### 📱 Physical device via Expo Go:
```bash
npx expo start --tunnel
```
Install **Expo Go** on your phone → scan the QR code.

> ⚠️ **Mobile Note:** Google OAuth on native mobile via Expo Go requires tunnel mode.
> For production mobile builds, use EAS Build with proper Android/iOS OAuth client IDs.

---

### STEP 9 — Deploy to Netlify

1. Push repo to GitHub
2. Go to https://netlify.com → **Add new site** → **Import from GitHub**
3. Select your repo
4. Set build settings:
   - Build command: `npx expo export --platform web`
   - Publish directory: `dist`
5. Add all environment variables under **Site Settings → Environment Variables**
6. Click **Deploy site** 🚀

---

## 🔐 How Authentication Works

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
         │   === ALLOWED_DOMAIN ?          │
         └─────────────────────────────────┘
              ↓ YES              ↓ NO
         ┌─────────┐      ┌──────────────────────────────┐
         │ Allowed │      │ auth.signOut() called         │
         └─────────┘      │ Error shown in UI             │
              ↓           └──────────────────────────────┘
    Upsert Firestore
    users/{uid} doc
              ↓
    Set auth context
              ↓
    Navigate → Dashboard
```

---

## 🛡 Route Protection

- **AppNavigator**: sets `initialRouteName` to `Dashboard` if logged in, `Login` if not
- **ProtectedRoute**: wraps Dashboard — if no session, redirects to Login
- **Direct URL access**: navigating to `/Dashboard` without login → redirected to Login
- **Token storage**: Firebase SDK (IndexedDB on web, AsyncStorage on native)

---

## 👥 Role System

| Role | How assigned | Extra UI |
|---|---|---|
| `user` | All new logins by default | Standard dashboard |
| `admin` | Email matches `ADMIN_EMAIL` in `.env` | Admin Panel section |

Role is stored in Firestore at `users/{uid}.role` and re-checked on every app start.

---

## ❓ Troubleshooting

| Error | Fix |
|---|---|
| `auth/unauthorized-domain` | Add domain to Firebase Auth → Authorized Domains |
| `auth/invalid-api-key` | Double-check `FIREBASE_API_KEY` in `.env` |
| `auth/popup-blocked` | Allow popups for localhost in your browser |
| `Cannot find module 'expo-constants'` | Run `npm install` again |
| White screen on web | Run `npx expo start --web --clear` |
| Firebase config not loading | Make sure `.env` is saved and expo restarted |
| SDK mismatch in Expo Go | Update Expo Go app to latest version |
| `dismiss` response on mobile OAuth | Use `--tunnel` flag when starting expo |

---

## 📝 Testing Notes

> Since `@hbplus.fit` is the client's domain and test credentials are not available,
> the app is configured with `ALLOWED_DOMAIN=gmail.com` for demonstration purposes.
> Switching to `hbplus.fit` requires a single environment variable change — no code modifications needed.

**Test accounts:**
- ✅ Any `@gmail.com` account → logs in as **User**
- ★ The email set as `ADMIN_EMAIL` → logs in as **Admin**
- ✗ Any other domain → blocked with error message
