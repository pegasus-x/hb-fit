// src/screens/LoginScreen.js

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Image,
  Platform,
  Dimensions,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ALLOWED_DOMAIN } from '../utils/domainValidator';

const { width, height } = Dimensions.get('window');

// ─── Google "G" SVG Icon (inline via Image data URI on web, or text fallback) ─
const GoogleIcon = () => (
  <View style={styles.googleIconWrap}>
    {Platform.OS === 'web' ? (
      <svg width="20" height="20" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    ) : (
      <Text style={styles.googleG}>G</Text>
    )}
  </View>
);

export default function LoginScreen({ navigation }) {
  const { login, authLoading, error, clearError, isAuthenticated } = useAuth();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isAuthenticated) {
      navigation.replace('Dashboard');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        delay: 100,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
    ]).start();

    // Ambient glow loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Button press pulse
  const handlePressIn = () => {
    Animated.spring(pulseAnim, { toValue: 0.97, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(pulseAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <View style={styles.root}>
      {/* Background grid pattern */}
      <View style={styles.gridOverlay} pointerEvents="none" />

      {/* Ambient glow orbs */}
      <Animated.View style={[styles.orb, styles.orbTL, { opacity: glowOpacity }]} />
      <Animated.View style={[styles.orb, styles.orbBR, { opacity: glowOpacity }]} />

      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>

        {/* Logo area */}
        <View style={styles.logoWrap}>
          <View style={styles.logoMark}>
            <Text style={styles.logoMarkText}>HB</Text>
          </View>
          <Text style={styles.logoPlus}>+</Text>
        </View>

        <Text style={styles.headline}>Welcome back</Text>
        <Text style={styles.subline}>
          Sign in with your <Text style={styles.domainHighlight}>@{ALLOWED_DOMAIN}</Text> account
        </Text>

        {/* Domain badge */}
        <View style={styles.domainBadge}>
          <View style={styles.domainDot} />
          <Text style={styles.domainBadgeText}>Restricted to @{ALLOWED_DOMAIN}</Text>
        </View>

        {/* Error message */}
        {error ? (
          <Animated.View style={[styles.errorBox, { opacity: fadeAnim }]}>
            <Text style={styles.errorIcon}>⚠</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={clearError} style={styles.errorClose}>
              <Text style={styles.errorCloseText}>✕</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : null}

        {/* Google Sign-In Button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            style={[styles.googleBtn, authLoading && styles.googleBtnDisabled]}
            onPress={login}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={authLoading}
            activeOpacity={0.9}
          >
            {authLoading ? (
              <View style={styles.loadingRow}>
                <LoadingDots />
                <Text style={styles.googleBtnText}>Authenticating…</Text>
              </View>
            ) : (
              <View style={styles.googleBtnInner}>
                <GoogleIcon />
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.footnote}>
          By signing in, you agree to our Terms of Service.{'\n'}
          Only organizational emails are permitted.
        </Text>
      </Animated.View>

      {/* Footer */}
      <Text style={styles.footer}>HBPlus © {new Date().getFullYear()} · Secure Access Portal</Text>
    </View>
  );
}

// Animated loading dots
const LoadingDots = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -6, duration: 250, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 250, useNativeDriver: true }),
          Animated.delay(500),
        ])
      ).start();
    anim(dot1, 0);
    anim(dot2, 150);
    anim(dot3, 300);
  }, []);

  const dotStyle = (anim) => ({
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#00E5C8',
    marginHorizontal: 2,
    transform: [{ translateY: anim }],
  });

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
      <Animated.View style={dotStyle(dot1)} />
      <Animated.View style={dotStyle(dot2)} />
      <Animated.View style={dotStyle(dot3)} />
    </View>
  );
};

const CARD_MAX = 420;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    backgroundImage: Platform.OS === 'web'
      ? 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #fff 0px, #fff 1px, transparent 1px, transparent 40px)'
      : undefined,
  },
  orb: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    ...(Platform.OS === 'web' ? { filter: 'blur(120px)' } : {}),
  },
  orbTL: {
    top: -100,
    left: -100,
    backgroundColor: '#00E5C820',
  },
  orbBR: {
    bottom: -100,
    right: -100,
    backgroundColor: '#7C3AED20',
  },
  card: {
    width: '100%',
    maxWidth: CARD_MAX,
    backgroundColor: '#13131A',
    borderRadius: 24,
    padding: 40,
    borderWidth: 1,
    borderColor: '#1E1E2E',
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)',
    } : {
      shadowColor: '#000',
      shadowOpacity: 0.6,
      shadowRadius: 40,
      elevation: 20,
    }),
  },
  logoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#00E5C8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoMarkText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0A0A0F',
    letterSpacing: -0.5,
  },
  logoPlus: {
    fontSize: 32,
    fontWeight: '300',
    color: '#00E5C8',
    marginLeft: 4,
    lineHeight: 40,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F0F0FA',
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subline: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 20,
  },
  domainHighlight: {
    color: '#00E5C8',
    fontWeight: '600',
  },
  domainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00E5C810',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#00E5C820',
    marginBottom: 28,
    alignSelf: 'flex-start',
  },
  domainDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E5C8',
    marginRight: 8,
  },
  domainBadgeText: {
    fontSize: 12,
    color: '#00E5C8',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FF4D4F15',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF4D4F40',
    padding: 12,
    marginBottom: 20,
  },
  errorIcon: {
    fontSize: 14,
    color: '#FF6B6B',
    marginRight: 8,
    marginTop: 1,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#FF9090',
    lineHeight: 19,
  },
  errorClose: {
    padding: 2,
    marginLeft: 8,
  },
  errorCloseText: {
    color: '#FF6B6B',
    fontSize: 13,
  },
  googleBtn: {
    backgroundColor: '#F8F8FF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      boxShadow: '0 4px 20px rgba(0,229,200,0.15)',
    } : {}),
  },
  googleBtnDisabled: {
    opacity: 0.7,
    backgroundColor: '#1E1E2E',
  },
  googleBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  googleIconWrap: {
    marginRight: 12,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleG: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4285F4',
  },
  googleBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A2E',
    letterSpacing: 0.1,
  },
  footnote: {
    fontSize: 11,
    color: '#3D3D55',
    textAlign: 'center',
    lineHeight: 17,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    fontSize: 11,
    color: '#2A2A3E',
    textAlign: 'center',
  },
});
