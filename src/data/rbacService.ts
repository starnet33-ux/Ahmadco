import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { sendPasswordResetEmail, type User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_SYSTEM_ROLES,
  SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_ROLE_ID,
} from '../lib/permissions';
import type {
  FirestoreAuditLog,
  InvitationRecord,
  RoleDefinition,
  UserProfile,
} from '../types/rbac';

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapUserDoc(data: Record<string, unknown>): UserProfile {
  return {
    uid: String(data.uid || ''),
    fullNameAr: String(data.fullNameAr || ''),
    fullNameEn: String(data.fullNameEn || ''),
    email: String(data.email || ''),
    phone: typeof data.phone === 'string' ? data.phone : '',
    jobTitle: typeof data.jobTitle === 'string' ? data.jobTitle : '',
    avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : '',
    roleId: String(data.roleId || 'viewer'),
    customPermissions: Array.isArray(data.customPermissions) ? data.customPermissions : [],
    deniedPermissions: Array.isArray(data.deniedPermissions) ? data.deniedPermissions : [],
    status: data.status === 'disabled' ? 'disabled' : 'active',
    inviteId: typeof data.inviteId === 'string' ? data.inviteId : undefined,
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
    lastLoginAt: data.lastLoginAt ? tsToIso(data.lastLoginAt) : undefined,
  };
}

function mapRoleDoc(data: Record<string, unknown>): RoleDefinition {
  return {
    id: String(data.id || ''),
    nameAr: String(data.nameAr || ''),
    nameEn: String(data.nameEn || ''),
    descriptionAr: String(data.descriptionAr || ''),
    descriptionEn: String(data.descriptionEn || ''),
    permissions: Array.isArray(data.permissions) ? data.permissions : [],
    isSystemRole: Boolean(data.isSystemRole),
    isProtected: Boolean(data.isProtected),
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : undefined,
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

function mapInviteDoc(data: Record<string, unknown>): InvitationRecord {
  return {
    id: String(data.id || ''),
    email: String(data.email || ''),
    fullNameAr: String(data.fullNameAr || ''),
    fullNameEn: String(data.fullNameEn || ''),
    phone: typeof data.phone === 'string' ? data.phone : '',
    jobTitle: typeof data.jobTitle === 'string' ? data.jobTitle : '',
    avatarUrl: typeof data.avatarUrl === 'string' ? data.avatarUrl : '',
    roleId: String(data.roleId || 'viewer'),
    customPermissions: Array.isArray(data.customPermissions) ? data.customPermissions : [],
    deniedPermissions: Array.isArray(data.deniedPermissions) ? data.deniedPermissions : [],
    status: (data.status as InvitationRecord['status']) || 'pending',
    invitedBy: String(data.invitedBy || ''),
    createdAt: tsToIso(data.createdAt),
    expiresAt: tsToIso(data.expiresAt),
  };
}

function safeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Bootstrap Roles & User Profile ──────────────────────────────────────────
export async function ensureSystemRoles(actorUid: string): Promise<void> {
  const path = 'roles';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    const existingIds = new Set(snap.docs.map((d) => d.id));
    const missing = DEFAULT_SYSTEM_ROLES.filter((r) => !existingIds.has(r.id));
    if (missing.length === 0) return;

    const batch = writeBatch(db);
    for (const role of missing) {
      batch.set(doc(db, path, role.id), {
        id: role.id,
        nameAr: role.nameAr,
        nameEn: role.nameEn,
        descriptionAr: role.descriptionAr,
        descriptionEn: role.descriptionEn,
        permissions: role.permissions,
        isSystemRole: role.isSystemRole,
        isProtected: role.isProtected,
        createdBy: actorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function bootstrapOrLoadUserProfile(
  fbUser: User
): Promise<{ profile: UserProfile | null; role: RoleDefinition | null; deniedReason?: string }> {
  if (!fbUser.email || !fbUser.emailVerified) {
    return { profile: null, role: null, deniedReason: 'email_unverified' };
  }

  const emailLower = fbUser.email.toLowerCase();
  const isOwnerEmail = emailLower === SUPER_ADMIN_EMAIL.toLowerCase();
  const userRef = doc(db, 'users', fbUser.uid);

  let profile: UserProfile | null = null;
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      profile = mapUserDoc(snap.data() as Record<string, unknown>);
      // Update lastLoginAt if active
      if (profile.status === 'active') {
        try {
          await updateDoc(userRef, {
            lastLoginAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // non-fatal timestamp sync
        }
      }
    } else if (isOwnerEmail) {
      // Bootstrap Super Admin profile atomically on first verified login
      const newProfilePayload = {
        uid: fbUser.uid,
        fullNameAr: fbUser.displayName || 'المدير الرئيسي',
        fullNameEn: fbUser.displayName || 'Super Admin',
        email: SUPER_ADMIN_EMAIL,
        phone: fbUser.phoneNumber || '',
        jobTitle: 'Super Admin',
        avatarUrl: fbUser.photoURL || '',
        roleId: SUPER_ADMIN_ROLE_ID,
        customPermissions: [],
        deniedPermissions: [],
        status: 'active',
        createdBy: fbUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      };
      await setDoc(userRef, newProfilePayload);
      await ensureSystemRoles(fbUser.uid);
      const freshSnap = await getDoc(userRef);
      profile = mapUserDoc(freshSnap.data() as Record<string, unknown>);
    } else {
      // Check for a pending invitation matching verified email
      const invQ = query(
        collection(db, 'invitations'),
        where('email', '==', fbUser.email),
        limit(5)
      );
      const invSnap = await getDocs(invQ);
      const pendingDoc = invSnap.docs.find((d) => {
        const inv = mapInviteDoc(d.data() as Record<string, unknown>);
        return inv.status === 'pending' && new Date(inv.expiresAt).getTime() > Date.now();
      });

      if (!pendingDoc) {
        return { profile: null, role: null, deniedReason: 'not_authorized' };
      }

      const invite = mapInviteDoc(pendingDoc.data() as Record<string, unknown>);
      const batch = writeBatch(db);
      batch.set(userRef, {
        uid: fbUser.uid,
        fullNameAr: invite.fullNameAr,
        fullNameEn: invite.fullNameEn,
        email: fbUser.email,
        phone: invite.phone || '',
        jobTitle: invite.jobTitle || '',
        avatarUrl: invite.avatarUrl || fbUser.photoURL || '',
        roleId: invite.roleId,
        customPermissions: invite.customPermissions,
        deniedPermissions: invite.deniedPermissions,
        status: 'active',
        inviteId: invite.id,
        createdBy: invite.invitedBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
      batch.update(doc(db, 'invitations', invite.id), { status: 'accepted' });
      await batch.commit();

      const freshSnap = await getDoc(userRef);
      profile = mapUserDoc(freshSnap.data() as Record<string, unknown>);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${fbUser.uid}`);
  }

  if (!profile) {
    return { profile: null, role: null, deniedReason: 'not_authorized' };
  }

  if (profile.status !== 'active' && !isOwnerEmail) {
    return { profile, role: null, deniedReason: 'account_disabled' };
  }

  // Ensure default system roles exist when Super Admin logs in
  if (isOwnerEmail) {
    await ensureSystemRoles(fbUser.uid);
  }

  // Load assigned role definition
  let role: RoleDefinition | null = null;
  try {
    const roleSnap = await getDoc(doc(db, 'roles', profile.roleId));
    if (roleSnap.exists()) {
      role = mapRoleDoc(roleSnap.data() as Record<string, unknown>);
    } else {
      const fallback = DEFAULT_SYSTEM_ROLES.find((r) => r.id === profile?.roleId);
      if (fallback) {
        const now = new Date().toISOString();
        role = { ...fallback, createdAt: now, updatedAt: now };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `roles/${profile.roleId}`);
  }

  return { profile, role };
}

// ─── Users CRUD (Super Admin Only) ───────────────────────────────────────────
export async function fetchAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => mapUserDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function updateUserAccess(
  uid: string,
  patch: Pick<
    UserProfile,
    'fullNameAr' | 'fullNameEn' | 'phone' | 'jobTitle' | 'avatarUrl' | 'roleId' | 'customPermissions' | 'deniedPermissions' | 'status'
  >,
  isTargetSuperAdmin = false
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload = isTargetSuperAdmin
      ? {
          fullNameAr: patch.fullNameAr.slice(0, 120),
          fullNameEn: patch.fullNameEn.slice(0, 120),
          phone: (patch.phone || '').slice(0, 40),
          jobTitle: (patch.jobTitle || '').slice(0, 100),
          avatarUrl: (patch.avatarUrl || '').slice(0, 500),
          updatedAt: serverTimestamp(),
        }
      : {
          fullNameAr: patch.fullNameAr.slice(0, 120),
          fullNameEn: patch.fullNameEn.slice(0, 120),
          phone: (patch.phone || '').slice(0, 40),
          jobTitle: (patch.jobTitle || '').slice(0, 100),
          avatarUrl: (patch.avatarUrl || '').slice(0, 500),
          roleId: patch.roleId,
          customPermissions: patch.customPermissions.slice(0, 120),
          deniedPermissions: patch.deniedPermissions.slice(0, 120),
          status: patch.status,
          updatedAt: serverTimestamp(),
        };
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserDocument(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

// ─── Roles CRUD ──────────────────────────────────────────────────────────────
export async function fetchAllRoles(): Promise<RoleDefinition[]> {
  try {
    const snap = await getDocs(query(collection(db, 'roles'), limit(60)));
    return snap.docs.map((d) => mapRoleDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roles');
  }
}

export async function createOrUpdateRole(
  role: Omit<RoleDefinition, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actorUid: string
): Promise<void> {
  const path = `roles/${role.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'roles', role.id), {
        id: role.id,
        nameAr: role.nameAr.slice(0, 80),
        nameEn: role.nameEn.slice(0, 80),
        descriptionAr: role.descriptionAr.slice(0, 400),
        descriptionEn: role.descriptionEn.slice(0, 400),
        permissions: role.permissions.slice(0, 200),
        isSystemRole: false,
        isProtected: false,
        createdBy: actorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'roles', role.id), {
        nameAr: role.nameAr.slice(0, 80),
        nameEn: role.nameEn.slice(0, 80),
        descriptionAr: role.descriptionAr.slice(0, 400),
        descriptionEn: role.descriptionEn.slice(0, 400),
        permissions: role.permissions.slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteRoleDocument(roleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'roles', roleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `roles/${roleId}`);
  }
}

// ─── Invitations CRUD (Never disrupts Super Admin Auth session!) ──────────────
export async function fetchAllInvitations(): Promise<InvitationRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'invitations'), limit(100)));
    return snap.docs.map((d) => mapInviteDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invitations');
  }
}

export async function createInvitation(
  payload: Omit<InvitationRecord, 'id' | 'status' | 'createdAt' | 'expiresAt' | 'invitedBy'>,
  actorUid: string
): Promise<string> {
  const id = safeId('inv');
  const expiresAt = Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
  try {
    await setDoc(doc(db, 'invitations', id), {
      id,
      email: payload.email.trim().toLowerCase().slice(0, 180),
      fullNameAr: payload.fullNameAr.trim().slice(0, 120),
      fullNameEn: payload.fullNameEn.trim().slice(0, 120),
      phone: (payload.phone || '').slice(0, 40),
      jobTitle: (payload.jobTitle || '').slice(0, 100),
      avatarUrl: (payload.avatarUrl || '').slice(0, 500),
      roleId: payload.roleId,
      customPermissions: payload.customPermissions.slice(0, 120),
      deniedPermissions: payload.deniedPermissions.slice(0, 120),
      status: 'pending',
      invitedBy: actorUid,
      createdAt: serverTimestamp(),
      expiresAt,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `invitations/${id}`);
  }
}

export async function revokeInvitation(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'invitations', id), { status: 'revoked' });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `invitations/${id}`);
  }
}

export async function deleteInvitation(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'invitations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `invitations/${id}`);
  }
}

// ─── Audit Logs (Append-only) ────────────────────────────────────────────────
export async function recordFirestoreAuditLog(
  entry: Omit<FirestoreAuditLog, 'id' | 'timestamp'>
): Promise<void> {
  const id = safeId('log');
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      userId: entry.userId,
      userName: entry.userName.slice(0, 140),
      action: entry.action.slice(0, 60),
      resource: entry.resource.slice(0, 80),
      resourceId: (entry.resourceId || '').slice(0, 128),
      description: entry.description.slice(0, 600),
      previousData: (entry.previousData || '').slice(0, 2000),
      newData: (entry.newData || '').slice(0, 2000),
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${id}`);
  }
}

export async function fetchFirestoreAuditLogs(): Promise<FirestoreAuditLog[]> {
  try {
    const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: String(data.id || d.id),
        userId: String(data.userId || ''),
        userName: String(data.userName || ''),
        action: String(data.action || ''),
        resource: String(data.resource || ''),
        resourceId: typeof data.resourceId === 'string' ? data.resourceId : '',
        description: String(data.description || ''),
        previousData: typeof data.previousData === 'string' ? data.previousData : '',
        newData: typeof data.newData === 'string' ? data.newData : '',
        timestamp: tsToIso(data.timestamp),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

// ─── Password Reset Link (Firebase Auth native) ──────────────────────────────
export async function triggerPasswordResetEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}
