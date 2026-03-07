// src/screens/DashboardScreen.js

import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Easing,
  Image,
  Platform,
  Dimensions,
  Modal,
  Pressable,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import { ALLOWED_DOMAIN } from '../utils/domainValidator';

const { width } = Dimensions.get('window');
const isWide = width > 700;

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ label, value, accent, delay }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 500,
      delay,
      easing: Easing.out(Easing.back(1.3)),
      useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View
      style={[
        styles.statCard,
        { borderColor: accent + '30', opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] },
      ]}
    >
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );
};

// ─── Role Badge ───────────────────────────────────────────────────────────────
const RoleBadge = ({ role }) => {
  const isAdmin = role === 'admin';
  return (
    <View style={[styles.roleBadge, isAdmin ? styles.roleBadgeAdmin : styles.roleBadgeUser]}>
      <Text style={[styles.roleBadgeText, isAdmin ? styles.roleBadgeTextAdmin : styles.roleBadgeTextUser]}>
        {isAdmin ? '★ Admin' : '● User'}
      </Text>
    </View>
  );
};

// ─── Sign Out Modal ───────────────────────────────────────────────────────────
const SignOutModal = ({ visible, onConfirm, onCancel, isLoading }) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 65,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Animated.View style={[styles.modalBackdrop, { opacity: opacityAnim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />

        {/* Card */}
        <Animated.View
          style={[
            styles.modalCard,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Icon */}
          <View style={styles.modalIconWrap}>
            <Text style={styles.modalIcon}>↪</Text>
          </View>

          {/* Copy */}
          <Text style={styles.modalTitle}>Sign out?</Text>
          <Text style={styles.modalDesc}>
            You'll be returned to the login screen. Your session will be ended securely.
          </Text>

          {/* Divider */}
          <View style={styles.modalDivider} />

          {/* Actions */}
          <View style={styles.modalActions}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={onCancel}
              activeOpacity={0.75}
            >
              <Text style={styles.modalCancelText}>Stay</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalConfirmBtn, isLoading && styles.modalConfirmBtnLoading]}
              onPress={onConfirm}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Text style={styles.modalConfirmText}>
                {isLoading ? 'Signing out…' : 'Yes, sign out'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const DashboardContent = ({ navigation }) => {
  const { user, dbUser, logout, authLoading, isAdmin } = useAuth();
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(contentAnim, { toValue: 0, duration: 600, delay: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogoutPress = () => {
    setShowSignOutModal(true);
  };

  const handleLogoutConfirm = async () => {
    await logout();
    setShowSignOutModal(false);
    navigation.replace('Login');
  };

  const handleLogoutCancel = () => {
    setShowSignOutModal(false);
  };

  const role = dbUser?.role || 'user';
  const joinDate = dbUser?.createdAt?.toDate
    ? dbUser.createdAt.toDate().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Today';

  const stats = [
    { label: 'Domain', value: `@${ALLOWED_DOMAIN}`, accent: '#00E5C8', delay: 0 },
    { label: 'Role', value: role.charAt(0).toUpperCase() + role.slice(1), accent: isAdmin ? '#F59E0B' : '#7C3AED', delay: 80 },
    { label: 'Member Since', value: joinDate, accent: '#3B82F6', delay: 160 },
    { label: 'Status', value: 'Active', accent: '#10B981', delay: 240 },
  ];

  return (
    <>
      <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
        {/* Background orbs */}
        <View style={styles.orbA} pointerEvents="none" />
        <View style={styles.orbB} pointerEvents="none" />

        {/* ── Top Navigation Bar ── */}
        <Animated.View style={[styles.navbar, { opacity: headerAnim }]}>
          <View style={styles.navBrand}>
            <View style={styles.navLogoMark}>
              <Text style={styles.navLogoText}>HB</Text>
            </View>
            <Text style={styles.navLogoPlus}>+</Text>
          </View>
          <View style={styles.navRight}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackText}>
                  {user?.displayName?.[0]?.toUpperCase() || '?'}
                </Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.logoutBtn}
              onPress={handleLogoutPress}
              disabled={authLoading}
              activeOpacity={0.75}
            >
              <Text style={styles.logoutBtnText}>Sign out</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Main Content ── */}
        <Animated.View style={[styles.body, { transform: [{ translateY: contentAnim }], opacity: headerAnim }]}>

          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <View style={styles.welcomeRow}>
              <View style={styles.welcomeTextGroup}>
                <Text style={styles.greeting}>
                  Welcome back,{'\n'}
                  <Text style={styles.greetingName}>
                    {user?.displayName?.split(' ')[0] || 'User'}
                  </Text>
                </Text>
                <Text style={styles.greetingEmail}>{user?.email}</Text>
              </View>
              <RoleBadge role={role} />
            </View>
            <View style={styles.welcomeDivider} />
          </View>

          {/* Stats Grid */}
          <Text style={styles.sectionTitle}>Account Overview</Text>
          <View style={[styles.statsGrid, isWide && styles.statsGridWide]}>
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </View>

          {/* Admin Panel (role-gated) */}
          {isAdmin && (
            <View style={styles.adminPanel}>
              <View style={styles.adminPanelHeader}>
                <Text style={styles.adminPanelIcon}>★</Text>
                <Text style={styles.adminPanelTitle}>Admin Panel</Text>
              </View>
              <Text style={styles.adminPanelDesc}>
                You have elevated privileges. Admin features like user management,
                audit logs, and system configuration are available to your account.
              </Text>
              <View style={styles.adminActions}>
                <View style={styles.adminActionItem}>
                  <Text style={styles.adminActionText}>👥 Manage Users</Text>
                </View>
                <View style={styles.adminActionItem}>
                  <Text style={styles.adminActionText}>📊 Analytics</Text>
                </View>
                <View style={styles.adminActionItem}>
                  <Text style={styles.adminActionText}>⚙️ Settings</Text>
                </View>
              </View>
            </View>
          )}

          {/* Security Info Card */}
          <View style={styles.securityCard}>
            <Text style={styles.securityTitle}>🔒 Security Snapshot</Text>
            <View style={styles.securityRow}>
              <Text style={styles.securityLabel}>Authentication</Text>
              <Text style={styles.securityValue}>Google OAuth 2.0</Text>
            </View>
            <View style={styles.securityRow}>
              <Text style={styles.securityLabel}>Domain Verified</Text>
              <Text style={[styles.securityValue, { color: '#10B981' }]}>✓ @{ALLOWED_DOMAIN}</Text>
            </View>
            <View style={styles.securityRow}>
              <Text style={styles.securityLabel}>Session</Text>
              <Text style={[styles.securityValue, { color: '#10B981' }]}>✓ Active & Secure</Text>
            </View>
            <View style={[styles.securityRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.securityLabel}>UID</Text>
              <Text style={[styles.securityValue, styles.uidText]} numberOfLines={1}>
                {user?.uid?.substring(0, 16)}…
              </Text>
            </View>
          </View>

        </Animated.View>
      </ScrollView>

      {/* ── Sign Out Modal ── */}
      <SignOutModal
        visible={showSignOutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
        isLoading={authLoading}
      />
    </>
  );
};

export default function DashboardScreen({ navigation }) {
  return (
    <ProtectedRoute navigation={navigation}>
      <DashboardContent navigation={navigation} />
    </ProtectedRoute>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0A0F',
  },
  scroll: {
    minHeight: '100%',
    paddingBottom: 60,
  },
  orbA: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#7C3AED15',
    ...(Platform.OS === 'web' ? { filter: 'blur(80px)' } : {}),
  },
  orbB: {
    position: 'absolute',
    bottom: 100,
    left: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#00E5C810',
    ...(Platform.OS === 'web' ? { filter: 'blur(80px)' } : {}),
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E2E',
    backgroundColor: '#0A0A0F',
  },
  navBrand: { flexDirection: 'row', alignItems: 'center' },
  navLogoMark: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#00E5C8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navLogoText: { fontSize: 14, fontWeight: '800', color: '#0A0A0F' },
  navLogoPlus: { fontSize: 24, fontWeight: '300', color: '#00E5C8', marginLeft: 3 },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#00E5C840' },
  avatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallbackText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  logoutBtn: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A3E',
    backgroundColor: '#13131A',
  },
  logoutBtnText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  body: {
    padding: 24,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  welcomeSection: { marginBottom: 32 },
  welcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  welcomeTextGroup: { flex: 1, marginRight: 12 },
  greeting: { fontSize: 15, color: '#6B7280', lineHeight: 26 },
  greetingName: { fontSize: 32, fontWeight: '700', color: '#F0F0FA', letterSpacing: -1 },
  greetingEmail: { fontSize: 13, color: '#3D3D55', marginTop: 4 },
  welcomeDivider: { height: 1, backgroundColor: '#1E1E2E', marginTop: 20 },
  roleBadge: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 4,
  },
  roleBadgeAdmin: { backgroundColor: '#F59E0B15', borderColor: '#F59E0B40' },
  roleBadgeUser: { backgroundColor: '#7C3AED15', borderColor: '#7C3AED40' },
  roleBadgeText: { fontSize: 12, fontWeight: '600' },
  roleBadgeTextAdmin: { color: '#F59E0B' },
  roleBadgeTextUser: { color: '#A78BFA' },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3D3D55',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  statsGridWide: { flexWrap: 'nowrap' },
  statCard: {
    flex: 1,
    minWidth: 130,
    backgroundColor: '#13131A',
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    ...(Platform.OS === 'web' ? { boxShadow: '0 4px 20px rgba(0,0,0,0.3)' } : {}),
  },
  statValue: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3, marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#3D3D55', fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.8 },
  adminPanel: {
    backgroundColor: '#F59E0B08',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F59E0B25',
    padding: 20,
    marginBottom: 24,
  },
  adminPanelHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  adminPanelIcon: { fontSize: 16, color: '#F59E0B', marginRight: 8 },
  adminPanelTitle: { fontSize: 15, fontWeight: '700', color: '#F59E0B' },
  adminPanelDesc: { fontSize: 13, color: '#6B7280', lineHeight: 20, marginBottom: 16 },
  adminActions: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  adminActionItem: {
    backgroundColor: '#F59E0B15',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#F59E0B25',
  },
  adminActionText: { fontSize: 13, color: '#F59E0B', fontWeight: '500' },
  securityCard: {
    backgroundColor: '#13131A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E1E2E',
    padding: 20,
  },
  securityTitle: { fontSize: 14, fontWeight: '600', color: '#9CA3AF', marginBottom: 16 },
  securityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A28',
  },
  securityLabel: { fontSize: 13, color: '#4B5563' },
  securityValue: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },
  uidText: { fontSize: 11, color: '#3D3D55', fontFamily: Platform.OS === 'web' ? 'monospace' : 'Courier' },

  // ── Modal Styles ──────────────────────────────────────────────────────────
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(6px)' } : {}),
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#13131A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E1E2E',
    paddingTop: 28,
    paddingHorizontal: 24,
    paddingBottom: 20,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { boxShadow: '0 24px 64px rgba(0,0,0,0.6)' } : {}),
  },
  modalIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FF4D4F12',
    borderWidth: 1,
    borderColor: '#FF4D4F30',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    fontSize: 22,
    color: '#FF6B6B',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F0F0FA',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#1E1E2E',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A2A3E',
    backgroundColor: '#1A1A28',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FF4D4F',
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { boxShadow: '0 4px 16px rgba(255,77,79,0.35)' } : {}),
  },
  modalConfirmBtnLoading: {
    opacity: 0.6,
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});