import type { User } from 'firebase/auth';
import type {
  PermissionAction,
  PermissionKey,
  PermissionResource,
  RoleDefinition,
  UserProfile,
} from '../types/rbac';

export const SUPER_ADMIN_EMAIL = 'a77108520@gmail.com';
export const SUPER_ADMIN_ROLE_ID = 'super_admin';

export interface ResourceMatrixMeta {
  key: PermissionResource;
  labelAr: string;
  labelEn: string;
  actions: PermissionAction[];
  superAdminOnly?: boolean;
}

export const PERMISSION_ACTIONS: { key: PermissionAction; labelAr: string; labelEn: string }[] = [
  { key: 'view', labelAr: 'العرض', labelEn: 'View' },
  { key: 'create', labelAr: 'الإضافة', labelEn: 'Create' },
  { key: 'edit', labelAr: 'التعديل', labelEn: 'Edit' },
  { key: 'delete', labelAr: 'الحذف', labelEn: 'Delete' },
  { key: 'publish', labelAr: 'النشر', labelEn: 'Publish' },
  { key: 'unpublish', labelAr: 'إلغاء النشر', labelEn: 'Unpublish' },
  { key: 'export', labelAr: 'التصدير', labelEn: 'Export' },
  { key: 'manage', labelAr: 'الإدارة الكاملة', labelEn: 'Manage' },
];

export const PERMISSION_RESOURCES: ResourceMatrixMeta[] = [
  { key: 'dashboard', labelAr: 'لوحة الإحصائيات', labelEn: 'Dashboard', actions: ['view', 'export'] },
  { key: 'products', labelAr: 'المنتجات', labelEn: 'Products', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'export', 'manage'] },
  { key: 'categories', labelAr: 'التصنيفات', labelEn: 'Categories', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'brands', labelAr: 'العلامات التجارية', labelEn: 'Brands', actions: ['view', 'create', 'edit', 'delete', 'manage'] },
  { key: 'pricing', labelAr: 'الأسعار والخصومات', labelEn: 'Pricing & Discounts', actions: ['view', 'edit', 'manage'] },
  { key: 'inventory', labelAr: 'المخزون', labelEn: 'Inventory', actions: ['view', 'edit', 'export', 'manage'] },
  { key: 'services', labelAr: 'الخدمات', labelEn: 'Services', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'projects', labelAr: 'المشاريع', labelEn: 'Projects', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'posts', labelAr: 'المقالات', labelEn: 'Articles', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'pages', labelAr: 'الصفحات', labelEn: 'Pages', actions: ['view', 'edit', 'publish', 'manage'] },
  { key: 'banners', labelAr: 'البانرات', labelEn: 'Banners', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'media', labelAr: 'الصور والملفات', labelEn: 'Media & Files', actions: ['view', 'create', 'delete', 'manage'] },
  { key: 'testimonials', labelAr: 'آراء العملاء', labelEn: 'Testimonials', actions: ['view', 'create', 'edit', 'delete', 'publish', 'unpublish', 'manage'] },
  { key: 'messages', labelAr: 'رسائل التواصل', labelEn: 'Contact Messages', actions: ['view', 'edit', 'delete', 'export', 'manage'] },
  { key: 'quotations', labelAr: 'طلبات عروض الأسعار', labelEn: 'Quotation Requests', actions: ['view', 'edit', 'delete', 'export', 'manage'] },
  { key: 'reports', labelAr: 'التقارير', labelEn: 'Reports', actions: ['view', 'export'] },
  { key: 'settings', labelAr: 'إعدادات الموقع', labelEn: 'Site Settings', actions: ['view', 'edit', 'manage'] },
  { key: 'users', labelAr: 'المستخدمون', labelEn: 'Users', actions: ['view', 'create', 'edit', 'delete', 'manage'], superAdminOnly: true },
  { key: 'roles', labelAr: 'الأدوار والصلاحيات', labelEn: 'Roles & Permissions', actions: ['view', 'create', 'edit', 'delete', 'manage'], superAdminOnly: true },
  { key: 'auditLogs', labelAr: 'سجل النشاط', labelEn: 'Audit Logs', actions: ['view', 'export'], superAdminOnly: true },
];

export const ALL_PERMISSION_KEYS: PermissionKey[] = PERMISSION_RESOURCES.flatMap((res) =>
  res.actions.map((act) => `${res.key}.${act}` as PermissionKey)
);

export const NON_SUPER_ADMIN_PERMISSION_KEYS: PermissionKey[] = PERMISSION_RESOURCES
  .filter((res) => !res.superAdminOnly)
  .flatMap((res) => res.actions.map((act) => `${res.key}.${act}` as PermissionKey));

export function makePermissionKey(resource: PermissionResource, action: PermissionAction): PermissionKey {
  return `${resource}.${action}`;
}

export const DEFAULT_SYSTEM_ROLES: Omit<RoleDefinition, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'super_admin',
    nameAr: 'المدير الرئيسي',
    nameEn: 'Super Admin',
    descriptionAr: 'يمتلك جميع صلاحيات الموقع وإدارة المستخدمين والأدوار والإعدادات دون استثناء.',
    descriptionEn: 'Unrestricted owner access across content, users, roles, settings, and audit logs.',
    permissions: ALL_PERMISSION_KEYS,
    isSystemRole: true,
    isProtected: true,
  },
  {
    id: 'admin',
    nameAr: 'مدير الموقع',
    nameEn: 'Admin',
    descriptionAr: 'يدير محتويات الموقع والمنتجات والخدمات والمشاريع والمقالات حسب الصلاحيات الممنوحة.',
    descriptionEn: 'Manages site catalog, content, and inquiries within assigned permissions.',
    permissions: NON_SUPER_ADMIN_PERMISSION_KEYS,
    isSystemRole: true,
    isProtected: false,
  },
  {
    id: 'product_manager',
    nameAr: 'مسؤول المنتجات',
    nameEn: 'Product Manager',
    descriptionAr: 'يدير المنتجات والتصنيفات والعلامات التجارية والأسعار والمخزون.',
    descriptionEn: 'Manages products, categories, brands, pricing, and inventory.',
    permissions: [
      'dashboard.view',
      'products.view', 'products.create', 'products.edit', 'products.publish', 'products.unpublish', 'products.export', 'products.manage',
      'categories.view', 'categories.create', 'categories.edit', 'categories.manage',
      'brands.view', 'brands.create', 'brands.edit', 'brands.manage',
      'pricing.view', 'pricing.edit',
      'inventory.view', 'inventory.edit', 'inventory.export',
      'media.view', 'media.create',
    ],
    isSystemRole: true,
    isProtected: false,
  },
  {
    id: 'content_manager',
    nameAr: 'مسؤول المحتوى',
    nameEn: 'Content Manager',
    descriptionAr: 'يدير الصفحات والمقالات والخدمات والمشاريع والصور والبانرات وآراء العملاء.',
    descriptionEn: 'Manages pages, articles, services, projects, banners, media, and testimonials.',
    permissions: [
      'dashboard.view',
      'services.view', 'services.create', 'services.edit', 'services.delete', 'services.publish', 'services.unpublish', 'services.manage',
      'projects.view', 'projects.create', 'projects.edit', 'projects.delete', 'projects.publish', 'projects.unpublish', 'projects.manage',
      'posts.view', 'posts.create', 'posts.edit', 'posts.delete', 'posts.publish', 'posts.unpublish', 'posts.manage',
      'pages.view', 'pages.edit', 'pages.publish',
      'banners.view', 'banners.create', 'banners.edit', 'banners.delete', 'banners.publish', 'banners.unpublish',
      'media.view', 'media.create', 'media.delete',
      'testimonials.view', 'testimonials.create', 'testimonials.edit', 'testimonials.publish', 'testimonials.unpublish',
    ],
    isSystemRole: true,
    isProtected: false,
  },
  {
    id: 'sales_manager',
    nameAr: 'مسؤول المبيعات',
    nameEn: 'Sales Manager',
    descriptionAr: 'يتابع طلبات عروض الأسعار ورسائل العملاء ويحدّث حالة الطلبات ويصدر التقارير.',
    descriptionEn: 'Handles quotation requests, contact messages, inquiry statuses, and exports.',
    permissions: [
      'dashboard.view',
      'products.view',
      'pricing.view',
      'inventory.view',
      'messages.view', 'messages.edit', 'messages.export', 'messages.manage',
      'quotations.view', 'quotations.edit', 'quotations.export', 'quotations.manage',
      'reports.view', 'reports.export',
    ],
    isSystemRole: true,
    isProtected: false,
  },
  {
    id: 'editor',
    nameAr: 'محرر المحتوى',
    nameEn: 'Editor',
    descriptionAr: 'يضيف ويعدل المحتوى المصرح له به دون الحذف أو النشر إلا عند منحه صلاحيات إضافية.',
    descriptionEn: 'Creates and edits assigned content without delete or publish rights.',
    permissions: [
      'dashboard.view',
      'products.view', 'products.create', 'products.edit',
      'services.view', 'services.edit',
      'projects.view', 'projects.create', 'projects.edit',
      'posts.view', 'posts.create', 'posts.edit',
      'media.view', 'media.create',
    ],
    isSystemRole: true,
    isProtected: false,
  },
  {
    id: 'viewer',
    nameAr: 'مراقب',
    nameEn: 'Viewer',
    descriptionAr: 'يستطيع الاطلاع على الأقسام والبيانات المصرح له بها دون إجراء تعديلات.',
    descriptionEn: 'Read-only access to authorized dashboard sections.',
    permissions: [
      'dashboard.view',
      'products.view',
      'categories.view',
      'brands.view',
      'services.view',
      'projects.view',
      'posts.view',
      'messages.view',
      'quotations.view',
      'reports.view',
    ],
    isSystemRole: true,
    isProtected: false,
  },
];

// ─── Central Authorization Functions (Deny Takes Precedence!) ───────────────
export interface AuthzContext {
  user: User | null;
  profile: UserProfile | null;
  role: RoleDefinition | null;
}

export function isAuthenticated(user: User | null): boolean {
  return Boolean(user && user.emailVerified);
}

export function isSuperAdmin(user: User | null, profile?: UserProfile | null): boolean {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) return true;
  if (profile && profile.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) return true;
  return false;
}

export function isActiveUser(user: User | null, profile: UserProfile | null): boolean {
  if (!isAuthenticated(user)) return false;
  if (isSuperAdmin(user, profile)) return true;
  return Boolean(profile && profile.status === 'active');
}

export function getEffectivePermissions(ctx: AuthzContext): Set<string> {
  if (isSuperAdmin(ctx.user, ctx.profile)) {
    return new Set(ALL_PERMISSION_KEYS);
  }
  if (!isActiveUser(ctx.user, ctx.profile) || !ctx.profile) {
    return new Set();
  }
  const granted = new Set<string>([
    ...(ctx.role?.permissions || []),
    ...(ctx.profile.customPermissions || []),
  ]);
  // Explicit deny ALWAYS wins on conflict
  for (const denied of ctx.profile.deniedPermissions || []) {
    granted.delete(denied);
  }
  // Never grant superAdminOnly resources to non-super-admins
  for (const res of PERMISSION_RESOURCES) {
    if (res.superAdminOnly) {
      for (const act of res.actions) {
        granted.delete(`${res.key}.${act}`);
      }
    }
  }
  return granted;
}

export function hasPermission(
  ctx: AuthzContext,
  resource: PermissionResource,
  action: PermissionAction
): boolean {
  if (isSuperAdmin(ctx.user, ctx.profile)) return true;
  if (!isActiveUser(ctx.user, ctx.profile)) return false;

  const meta = PERMISSION_RESOURCES.find((r) => r.key === resource);
  if (meta?.superAdminOnly) return false;

  const key = makePermissionKey(resource, action);
  const manageKey = makePermissionKey(resource, 'manage');
  const denied = new Set(ctx.profile?.deniedPermissions || []);

  // Explicit denial takes absolute precedence
  if (denied.has(key) || denied.has(manageKey)) return false;

  const effective = getEffectivePermissions(ctx);
  return effective.has(key) || effective.has(manageKey);
}

export const canView = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'view');

export const canCreate = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'create');

export const canEdit = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'edit');

export const canDelete = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'delete');

export const canPublish = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'publish');

export const canExport = (ctx: AuthzContext, resource: PermissionResource) =>
  hasPermission(ctx, resource, 'export');
