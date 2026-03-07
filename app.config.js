export default {
  expo: {
    name: "HBPlus Fitness",
    slug: "hbplus",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#0A0A0F"
    },
    assetBundlePatterns: ["**/*"],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.hbplus.fitness",
      infoPlist: {
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: true
        }
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#0A0A0F"
      },
      package: "com.hbplus.fitness"
    },
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro",
      title: "HBPlus Fitness"
    },
    scheme: "hbplus",
    plugins: ["expo-secure-store", "expo-web-browser"],
    extra: {
      ALLOWED_DOMAIN: process.env.ALLOWED_DOMAIN || "gmail.com",
      ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
      FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || "",
      FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN || "",
      FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
      FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || "",
      FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
      FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || "",
      GOOGLE_CLIENT_ID_WEB: process.env.GOOGLE_CLIENT_ID_WEB || "",
    }
  }
};
