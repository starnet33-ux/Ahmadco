import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Copy, Pencil, Trash2, Lock, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  createOrUpdateRole,
  deleteRoleDocument,
  fetchAllRoles,
  fetchAllUsers,
  recordFirestoreAuditLog,
} from '../../data/rbacService';
import { generateSlug } from '../../data/repository';
import type { RoleDefinition, UserProfile } from '../../types/rbac';
import { PermissionMatrix } from '../../components/admin/PermissionMatrix';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export const AdminRolesPage: React.FC = () => {
  const { lang, showToast } = useApp();
  const { firebaseUser, profile: currentProfile } = useAuth();

  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [draft, setDraft] = useState<Omit<RoleDefinition, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RoleDefinition | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, u] = await Promise.all([fetchAllRoles(), fetchAllUsers()]);
      setRoles(r);
      setUsers(u);
    } catch {
      showToast(lang === 'ar' ? 'تعذر تحميل الأدوار.' : 'Failed to load roles.', 'error');
    } finally {
      setLoading(false);
    }
  }, [lang, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const countUsersForRole = (roleId: string) => users.filter((u) => u.roleId === roleId).length;

  const openNewRole = () => {
    setIsNew(true);
    setDraft({
      id: '',
      nameAr: '',
      nameEn: '',
      descriptionAr: '',
      descriptionEn: '',
      permissions: ['dashboard.view'],
      isSystemRole: false,
      isProtected: false,
    });
  };

  const duplicateRole = (role: RoleDefinition) => {
    setIsNew(true);
    setDraft({
      id: `${role.id}_copy_${Math.random().toString(36).slice(2, 5)}`,
      nameAr: `${role.nameAr} (نسخة)`,
      nameEn: `${role.nameEn} (Copy)`,
      descriptionAr: role.descriptionAr,
      descriptionEn: role.descriptionEn,
      permissions: role.permissions.filter((p) => !p.startsWith('users.') && !p.startsWith('roles.') && !p.startsWith('auditLogs.')),
      isSystemRole: false,
      isProtected: false,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !firebaseUser) return;
    const roleId = draft.id.trim() || generateSlug(draft.nameEn).replace(/-/g, '_');
    if (!/^[a-zA-Z0-9_-]+$/.test(roleId)) {
      showToast(
        lang === 'ar' ? 'استخدم أحرفاً إنجليزية وأرقاماً وشرطات فقط لمعرّف الدور.' : 'Use letters, digits, underscores, or hyphens for role ID.',
        'error'
      );
      return;
    }
    try {
      await createOrUpdateRole({ ...draft, id: roleId }, isNew, firebaseUser.uid);
      await recordFirestoreAuditLog({
        userId: firebaseUser.uid,
        userName: currentProfile?.fullNameEn || 'Super Admin',
        action: isNew ? 'create_role' : 'update_role',
        resource: 'roles',
        resourceId: roleId,
        description: `${isNew ? 'Created' : 'Updated'} role ${draft.nameEn} (${draft.permissions.length} permissions)`,
      });
      showToast(lang === 'ar' ? 'تم حفظ الدور والصلاحيات بنجاح.' : 'Role saved successfully.');
      setDraft(null);
      load();
    } catch {
      showToast(lang === 'ar' ? 'تعذر حفظ الدور.' : 'Failed to save role.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            {lang === 'ar' ? 'الأدوار والصلاحيات' : 'Roles & Permissions'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'ar'
              ? 'إدارة الأدوار النظامية والمخصصة مع حماية دور المدير الرئيسي (Super Admin).'
              : 'Manage system and custom roles. The Super Admin role is permanently protected.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openNewRole}
          className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#053E2F]"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ar' ? 'إنشاء دور جديد' : 'Create Custom Role'}</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {roles.map((role) => {
            const assignedCount = countUsersForRole(role.id);
            const canDeleteRole = !role.isProtected && !role.isSystemRole && assignedCount === 0;
            return (
              <div
                key={role.id}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-1.5">
                      <span>{lang === 'ar' ? role.nameAr : role.nameEn}</span>
                      {role.isProtected && <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />}
                    </h3>
                    <span className="font-tech text-xs text-slate-500">
                      {assignedCount} {lang === 'ar' ? 'مستخدم' : 'users'}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {lang === 'ar' ? role.descriptionAr : role.descriptionEn}
                  </p>
                  <p className="mt-3 text-[11px] font-tech text-[#064E3B]">
                    {role.permissions.length} {lang === 'ar' ? 'صلاحية' : 'permissions'}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => duplicateRole(role)}
                    title={lang === 'ar' ? 'نسخ الدور' : 'Duplicate'}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'نسخ' : 'Copy'}</span>
                  </button>
                  {!role.isProtected && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setDraft(role);
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#064E3B] hover:bg-emerald-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
                    </button>
                  )}
                  {canDeleteRole && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(role)}
                      className="inline-flex items-center rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Role Modal */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {isNew
                  ? lang === 'ar' ? 'إنشاء دور جديد' : 'Create Role'
                  : lang === 'ar' ? 'تعديل الدور والصلاحيات' : 'Edit Role & Permissions'}
              </h3>
              <button type="button" onClick={() => setDraft(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder={lang === 'ar' ? 'اسم الدور (عربي)' : 'Role Name (AR)'}
                  value={draft.nameAr}
                  onChange={(e) => setDraft({ ...draft, nameAr: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  dir="ltr"
                  placeholder="Role Name (EN)"
                  value={draft.nameEn}
                  onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  dir="ltr"
                  disabled={!isNew}
                  placeholder="role_id_slug"
                  value={draft.id}
                  onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech disabled:bg-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  rows={2}
                  placeholder={lang === 'ar' ? 'وصف الدور (عربي)' : 'Description (AR)'}
                  value={draft.descriptionAr}
                  onChange={(e) => setDraft({ ...draft, descriptionAr: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  dir="ltr"
                  placeholder="Description (EN)"
                  value={draft.descriptionEn}
                  onChange={(e) => setDraft({ ...draft, descriptionEn: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-sm font-bold text-[#0F172A]">
                  {lang === 'ar' ? 'مصفوفة الصلاحيات' : 'Permission Matrix'}
                </h4>
                <PermissionMatrix
                  mode="role"
                  selectedPermissions={draft.permissions}
                  onChange={(permissions) => setDraft({ ...draft, permissions })}
                />
              </div>
            </div>
            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button type="button" onClick={() => setDraft(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">
                {lang === 'ar' ? 'حفظ الدور' : 'Save Role'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget || !firebaseUser) return;
          await deleteRoleDocument(deleteTarget.id);
          await recordFirestoreAuditLog({
            userId: firebaseUser.uid,
            userName: currentProfile?.fullNameEn || 'Super Admin',
            action: 'delete_role',
            resource: 'roles',
            resourceId: deleteTarget.id,
            description: `Deleted custom role ${deleteTarget.nameEn}`,
          });
          setDeleteTarget(null);
          showToast(lang === 'ar' ? 'تم حذف الدور.' : 'Role deleted.');
          load();
        }}
      />
    </div>
  );
};
