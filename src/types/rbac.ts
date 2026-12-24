export type PermissionResource =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'brands'
  | 'pricing'
  | 'inventory'
  | 'services'
  | 'projects'
  | 'posts'
  | 'pages'
  | 'banners'
  | 'media'
  | 'testimonials'
  | 'messages'
  | 'quotations'
  | 'reports'
  | 'settings'
  | 'users'
  | 'roles'
  | 'auditLogs';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'publish'
  | 'unpublish'
  | 'export'
  | 'manage';

export type PermissionKey = `${PermissionResource}.${PermissionAction}`;

export type UserAccountStatus = 'active' | 'disabled';
export type InvitationStatus = 'pending' | 'accepted' | 'revoked' | 'expired';

export interface UserProfile {
  uid: string;
  fullNameAr: string;
  fullNameEn: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  avatarUrl?: string;
  roleId: string;
  customPermissions: string[];
  deniedPermissions: string[];
  status: UserAccountStatus;
  inviteId?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface RoleDefinition {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  permissions: string[];
  isSystemRole: boolean;
  isProtected: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationRecord {
  id: string;
  email: string;
  fullNameAr: string;
  fullNameEn: string;
  phone?: string;
  jobTitle?: string;
  avatarUrl?: string;
  roleId: string;
  customPermissions: string[];
  deniedPermissions: string[];
  status: InvitationStatus;
  invitedBy: string;
  createdAt: string;
  expiresAt: string;
}

export interface FirestoreAuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  resourceId?: string;
  description: string;
  previousData?: string;
  newData?: string;
  timestamp: string;
}
