import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import type { PermissionAction, PermissionResource } from '../../types/rbac';

interface ProtectedRouteProps {
  children: React.ReactNode;
  superAdminOnly?: boolean;
  resource?: PermissionResource;
  action?: PermissionAction;
  anyOf?: Array<{ resource: PermissionResource; action?: PermissionAction }>;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  superAdminOnly = false,
  resource,
  action = 'view',
  anyOf,
}) => {
  const { authReady, isActiveUser, isSuperAdmin, hasPermission } = useAuth();
  const { lang } = useApp();

  if (!authReady) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#064E3B] border-t-transparent" />
      </div>
    );
  }

  if (!isActiveUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const denied =
    (superAdminOnly && !isSuperAdmin) ||
    (resource && !hasPermission(resource, action)) ||
    (anyOf && anyOf.length > 0 && !anyOf.some((req) => hasPermission(req.resource, req.action ?? 'view')));

  if (denied) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-10 text-center max-w-lg mx-auto my-12">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600 mb-3" />
        <h2 className="text-lg font-bold text-[#0F172A]">
          {lang === 'ar' ? 'صلاحية غير كافية' : 'Access Denied'}
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {lang === 'ar'
            ? 'لا يملك حسابك الصلاحية المطلوبة للوصول إلى هذا القسم.'
            : 'Your account does not have permission to access this section.'}
        </p>
        <Link
          to="/admin"
          className="mt-5 inline-flex rounded-lg bg-[#064E3B] px-5 py-2 text-xs font-semibold text-white"
        >
          {lang === 'ar' ? 'العودة إلى لوحة الإحصائيات' : 'Back to Dashboard'}
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};
