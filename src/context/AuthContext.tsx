import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import {
  canCreate as canCreateFn,
  canDelete as canDeleteFn,
  canEdit as canEditFn,
  canExport as canExportFn,
  canPublish as canPublishFn,
  canView as canViewFn,
  hasPermission as hasPermissionFn,
  isActiveUser as isActiveUserFn,
  isAuthenticated as isAuthenticatedFn,
  isSuperAdmin as isSuperAdminFn,
  type AuthzContext,
} from '../lib/permissions';
import {
  bootstrapOrLoadUserProfile,
  recordFirestoreAuditLog,
  triggerPasswordResetEmail,
} from '../data/rbacService';
import type {
  PermissionAction,
  PermissionResource,
  RoleDefinition,
  UserProfile,
} from '../types/rbac';

export type AuthDeniedReason = 'email_unverified' | 'account_disabled' | 'not_authorized' | null;

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  role: RoleDefinition | null;
  deniedReason: AuthDeniedReason;
  authError: string | null;
  // Auth actions
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendResetLink: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  // RBAC guard helpers
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  isActiveUser: boolean;
  hasPermission: (resource: PermissionResource, action: PermissionAction) => boolean;
  canView: (resource: PermissionResource) => boolean;
  canCreate: (resource: PermissionResource) => boolean;
  canEdit: (resource: PermissionResource) => boolean;
  canDelete: (resource: PermissionResource) => boolean;
  canPublish: (resource: PermissionResource) => boolean;
  canExport: (resource: PermissionResource) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<RoleDefinition | null>(null);
  const [deniedReason, setDeniedReason] = useState<AuthDeniedReason>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadProfileForUser = useCallback(async (user: User | null) => {
    setAuthError(null);
    if (!user) {
      setProfile(null);
      setRole(null);
      setDeniedReason(null);
      return;
    }

    try {
      const result = await bootstrapOrLoadUserProfile(user);
      setProfile(result.profile);
      setRole(result.role);
      setDeniedReason(result.deniedReason ? (result.deniedReason as AuthDeniedReason) : null);
    } catch (err) {
      setProfile(null);
      setRole(null);
      setDeniedReason(null);
      setAuthError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await loadProfileForUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, [loadProfileForUser]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setDeniedReason(null);
    const cred = await signInWithPopup(auth, googleProvider);
    if (cred.user.emailVerified) {
      await loadProfileForUser(cred.user);
      try {
        await recordFirestoreAuditLog({
          userId: cred.user.uid,
          userName: cred.user.displayName || cred.user.email || 'User',
          action: 'login',
          resource: 'auth',
          description: `Signed in via Google (${cred.user.email})`,
        });
      } catch {
        // non-fatal if uninvited
      }
    }
  }, [loadProfileForUser]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      setDeniedReason(null);
      const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      await loadProfileForUser(cred.user);
      if (cred.user.emailVerified) {
        try {
          await recordFirestoreAuditLog({
            userId: cred.user.uid,
            userName: cred.user.displayName || cred.user.email || 'User',
            action: 'login',
            resource: 'auth',
            description: `Signed in via email/password (${cred.user.email})`,
          });
        } catch {
          // non-fatal
        }
      }
    },
    [loadProfileForUser]
  );

  const sendResetLink = useCallback(async (email: string) => {
    await triggerPasswordResetEmail(email);
  }, []);

  const logout = useCallback(async () => {
    if (firebaseUser && profile?.status === 'active') {
      try {
        await recordFirestoreAuditLog({
          userId: firebaseUser.uid,
          userName: profile.fullNameEn || firebaseUser.email || 'User',
          action: 'logout',
          resource: 'auth',
          description: `Signed out (${firebaseUser.email})`,
        });
      } catch {
        // non-fatal
      }
    }
    await signOut(auth);
    setProfile(null);
    setRole(null);
    setDeniedReason(null);
  }, [firebaseUser, profile]);

  const refreshProfile = useCallback(async () => {
    await loadProfileForUser(auth.currentUser);
  }, [loadProfileForUser]);

  const authzCtx: AuthzContext = useMemo(
    () => ({ user: firebaseUser, profile, role }),
    [firebaseUser, profile, role]
  );

  const value: AuthContextValue = useMemo(
    () => ({
      authReady,
      firebaseUser,
      profile,
      role,
      deniedReason,
      authError,
      signInWithGoogle,
      signInWithEmail,
      sendResetLink,
      logout,
      refreshProfile,
      isAuthenticated: isAuthenticatedFn(firebaseUser),
      isSuperAdmin: isSuperAdminFn(firebaseUser, profile),
      isActiveUser: isActiveUserFn(firebaseUser, profile),
      hasPermission: (r, a) => hasPermissionFn(authzCtx, r, a),
      canView: (r) => canViewFn(authzCtx, r),
      canCreate: (r) => canCreateFn(authzCtx, r),
      canEdit: (r) => canEditFn(authzCtx, r),
      canDelete: (r) => canDeleteFn(authzCtx, r),
      canPublish: (r) => canPublishFn(authzCtx, r),
      canExport: (r) => canExportFn(authzCtx, r),
    }),
    [
      authReady,
      firebaseUser,
      profile,
      role,
      deniedReason,
      authError,
      signInWithGoogle,
      signInWithEmail,
      sendResetLink,
      logout,
      refreshProfile,
      authzCtx,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
