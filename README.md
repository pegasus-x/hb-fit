# HBPlus — Secure Cross-Platform Login

> A production-ready React Native (+ React Native for Web) application with Google OAuth 2.0 and strict domain-based access control. One codebase runs on Android, iOS, and Web.

🌐 **Live Demo:** [hb-fit.netlify.app](https://hb-fit.netlify.app)

---

## ✦ Screenshots

| Login Screen | Dashboard (User) | Dashboard (Admin) |
|---|---|---|
| Dark premium UI with Google SSO | Stats, security snapshot | Extra admin panel visible |

---

## ✦ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK 54 |
| Web Support | React Native Web |
| Authentication | Google OAuth 2.0 via Firebase Auth |
| Database | Cloud Firestore |
| Navigation | React Navigation v6 |
| State Management | React Context API + Hooks |
| Deployment | Netlify (Web) |
| Platform | Android · iOS · Web (single codebase) |

---

## ✦ Project Structure

```
hbplus-auth/
├── App.js                          # Root component
├── index.js                        # Expo entry point
├── app.config.js                   # Expo + env config (reads from env variables)
├── package.json
├── babel.config.js
├── web/
│   └── index.html                  # Custom web entry point
└── src/
    ├── context/
    │   └── AuthContext.js          # Global auth state, login/logout logic
    ├── navigation/
    │   └── AppNavigator.js         # Stack navigator, route protection
    ├── screens/
    │   ├── LoginScreen.js          # Google SSO login page
    │   └── DashboardScreen.js      # Protected dashboard
    ├── components/
    │   └── ProtectedRoute.js       # HOC: redirects unauthenticated users
    └── utils/
        ├── firebase.js             # Firebase init, Firestore helpers
        └── domainValidator.js      # Email domain validation logic
```

---

## ✦ Authentication Flow

```
User clicks "Continue with Google"
        │
        ▼
Google OAuth popup / redirect
        │
        ▼
Firebase returns user object (email, uid, name, photo)
        │
        ▼
┌───────────────────────────────────────┐
│       Domain Validation Check         │
│  email.split('@')[1] === ALLOWED_DOMAIN│
└───────────────────────────────────────┘
        │
   ┌────┴────┐
   ✓ Match   ✗ No Match
   │         │
   ▼         ▼
Upsert     Sign user OUT of Firebase immediately
Firestore  Show error: "Access restricted.
user doc   Please login using your official
   │       domain email (@hbplus.fit)."
   ▼
Set auth state → navigate to Dashboard
```

### Domain Restriction (How It Works)

The core logic lives in `src/utils/domainValidator.js`:

```js
export const ALLOWED_DOMAIN = Constants.expoConfig?.extra?.ALLOWED_DOMAIN || 'hbplus.fit';

export const validateEmailDomain = (email) => {
  const domain = email.trim().toLowerCase().split('@')[1];
  if (domain !== ALLOWED_DOMAIN) {
    return {
      valid: false,
      error: `Access restricted. Please login using your official domain email (@${ALLOWED_DOMAIN}).`
    };
  }
  return { valid: true, domain };
};
```

**Key points:**
- Validation runs **before** any user data is stored.
- If the domain doesn't match, `auth.signOut()` is called immediately — the Firebase session is terminated.
- The error is surfaced in the UI. No user record is ever written to Firestore for disallowed domains.
- The allowed domain is fully configurable via environment variables — **no code changes needed.**

---

## ✦ Role-Based Access

| Role | How Assigned | What They See |
|---|---|---|
| `user` | Default for all new logins | Stats, security snapshot |
| `admin` | Email matches `ADMIN_EMAIL` env var | + Admin Panel with user management links |

Role is stored in Firestore at `users/{uid}.role` and re-hydrated on every session start.

---

## ✦ Setup Instructions

### Prerequisites

- Node.js ≥ 18
- Expo CLI: `npm install -g expo-cli`
- A Firebase project (free tier works)
- Google OAuth credentials

---

### Step 1 — Clone & Install

```bash
git clone https://github.com/pegasus-x/hb-fit.git
cd hb-fit
npm install
```

---

### Step 2 — Environment Variables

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

### Step 3 — Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com) → **Create project**
2. Enable **Authentication** → Sign-in methods → **Google** → Enable
3. Create **Firestore Database** (start in test mode for development)
4. Register a **Web App** in Project Settings → copy the config values into `.env`

**Authorized domains** (Firebase Console → Auth → Settings → Authorized domains):
- Add `localhost` (for dev)
- Add your production domain (e.g. `your-app.netlify.app`)

---

### Step 4 — Google OAuth Credentials

Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials:

**Authorized JavaScript Origins:**
```
http://localhost:8081
https://your-app.netlify.app
```

**Authorized Redirect URIs:**
```
https://your-project.firebaseapp.com/__/auth/handler
http://localhost:8081
https://your-app.netlify.app
https://your-app.netlify.app/__/auth/handler
```

---

### Step 5 — Run the App

```bash
# Web (browser)
npx expo start --web

# Android / iOS via Expo Go
npx expo start --tunnel
```

---

### Step 6 — Deploy to Netlify

1. Push repo to GitHub
2. Connect repo in [Netlify](https://netlify.com)
3. Set build command: `npx expo export --platform web`
4. Set publish directory: `dist`
5. Add all environment variables in Netlify → Site Settings → Environment Variables
6. Deploy!

---

## ✦ Security Architecture

### Protected Routes
- `AppNavigator` sets `initialRouteName` based on `isAuthenticated`
- `ProtectedRoute` component wraps the Dashboard and redirects unauthenticated users to Login
- Direct URL access to `/Dashboard` without a session redirects to Login

### Token Handling
- Firebase ID tokens are managed entirely by the Firebase SDK
- `onAuthStateChanged` listener re-validates session on every app load
- AsyncStorage used for native session persistence

### Domain Enforcement (Defense in Depth)
1. **Client-side** — validation in `AuthContext.handleSignInResult` before state is set
2. **Immediate revocation** — `auth.signOut()` called instantly for disallowed domains
3. **Firestore rules (recommended)** — add server-side rules:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null
        && request.auth.uid == uid
        && request.auth.token.email.matches('.*@hbplus\\.fit$');
    }
  }
}
```

---

## ✦ Environment Variables

| Key | Description |
|---|---|
| `ALLOWED_DOMAIN` | Email domain allowed to log in (e.g. `hbplus.fit`) |
| `ADMIN_EMAIL` | Full email that gets `admin` role |
| `FIREBASE_API_KEY` | Firebase Web API Key |
| `FIREBASE_AUTH_DOMAIN` | `project.firebaseapp.com` |
| `FIREBASE_PROJECT_ID` | Firebase Project ID |
| `FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket |
| `FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID |
| `FIREBASE_APP_ID` | Firebase App ID |
| `GOOGLE_CLIENT_ID_WEB` | OAuth 2.0 Web Client ID |

---

## ✦ Firestore Data Model

```
users/
  {uid}/
    uid: string
    email: string
    displayName: string
    photoURL: string
    role: "user" | "admin"
    createdAt: Timestamp
    lastLoginAt: Timestamp
```

---

## ✦ Cross-Platform Notes

| Feature | Web | Android | iOS |
|---|---|---|---|
| Google Sign-In | ✅ Firebase Popup | ✅ Expo Go (tunnel) | ✅ Expo Go (tunnel) |
| SVG Google icon | ✅ Native SVG | Text fallback | Text fallback |
| Blur effects | ✅ CSS filter | Not rendered | Not rendered |
| Secure storage | Firebase IndexedDB | AsyncStorage | AsyncStorage |
| Deployed | ✅ Netlify | Via Expo Go | Via Expo Go |

---

## ✦ Mobile Limitation Note

> Google OAuth on native mobile (Android/iOS) via **Expo Go** requires additional configuration. The web version is fully functional and demonstrates all features including domain validation, role-based access, and protected routes.
>
> For full native mobile support, a standalone build using **EAS Build** with a proper Android/iOS OAuth client ID would be required. The domain configuration (`ALLOWED_DOMAIN`) is environment-variable driven — switching from `gmail.com` (test) to `hbplus.fit` (production) requires only a single config change with no code modifications.

---

## ✦ License

MIT — built for the HBPlus engineering challenge.
