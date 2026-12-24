import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Mail,
  ShieldCheck,
  UserX,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { SUPER_ADMIN_EMAIL } from '../../lib/permissions';
import {
  createInvitation,
  deleteInvitation,
  deleteUserDocument,
  fetchAllInvitations,
  fetchAllRoles,
  fetchAllUsers,
  recordFirestoreAuditLog,
  revokeInvitation,
  triggerPasswordResetEmail,
  updateUserAccess,
} from '../../data/rbacService';
import type { InvitationRecord, RoleDefinition, UserAccountStatus, UserProfile } from '../../types/rbac';
import { PermissionMatrix } from '../../components/admin/PermissionMatrix';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SmartImage } from '../../components/common/SmartImage';

export const AdminUsersPage: React.FC = () => {
  const { lang, showToast } = useApp();
  const { firebaseUser, profile: currentProfile } = useAuth();

  const [tab, setTab] = useState<'users' | 'invitations'>('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [invitations, setInvitations] = useState<InvitationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserAccountStatus>('all');

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    fullNameAr: '',
    fullNameEn: '',
    email: '',
    phone: '',
    jobTitle: '',
    avatarUrl: '',
    roleId: 'editor',
    customPermissions: [] as string[],
    deniedPermissions: [] as string[],
  });

  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'user' | 'invite'; id: string; label: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [u, r, inv] = await Promise.all([
        fetchAllUsers(),
        fetchAllRoles(),
        fetchAllInvitations(),
      ]);
      setUsers(u);
      setRoles(r);
      setInvitations(inv);
    } catch {
      showToast(
        lang === 'ar' ? 'تعذر تحميل بيانات المستخدمين من Firestore.' : 'Failed to load users from Firestore.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [lang, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const roleMap = useMemo(() => {
    const map = new Map<string, RoleDefinition>();
    roles.forEach((r) => map.set(r.id, r));
    return map;
  }, [roles]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.roleId !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return [u.fullNameAr, u.fullNameEn, u.email, u.phone, u.jobTitle]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [users, query, roleFilter, statusFilter]);

  const assignableRoles = roles.filter((r) => r.id !== 'super_admin');

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (inviteForm.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      showToast(
        lang === 'ar' ? 'هذا البريد مخصص للمدير الرئيسي بالفعل.' : 'This email is reserved for the Super Admin.',
        'error'
      );
      return;
    }
    try {
      const id = await createInvitation(inviteForm, firebaseUser.uid);
      await recordFirestoreAuditLog({
        userId: firebaseUser.uid,
        userName: currentProfile?.fullNameEn || firebaseUser.email || 'Super Admin',
        action: 'invite_user',
        resource: 'users',
        resourceId: id,
        description: `Invited ${inviteForm.email} with role ${inviteForm.roleId}`,
      });
      showToast(
        lang === 'ar'
          ? 'تم إنشاء الدعوة بنجاح وحفظ صلاحياتها في Firestore. يمكن للمستخدم الآن تسجيل الدخول ببريده المعتمد.'
          : 'Invitation created securely without disrupting your session.'
      );
      setShowInviteModal(false);
      setInviteForm({
        fullNameAr: '',
        fullNameEn: '',
        email: '',
        phone: '',
        jobTitle: '',
        avatarUrl: '',
        roleId: assignableRoles[0]?.id || 'editor',
        customPermissions: [],
        deniedPermissions: [],
      });
      loadData();
    } catch {
      showToast(lang === 'ar' ? 'تعذر إنشاء الدعوة.' : 'Failed to create invitation.', 'error');
    }
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !firebaseUser) return;
    const isTargetOwner =
      editingUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
      editingUser.roleId === 'super_admin';
    try {
      await updateUserAccess(
        editingUser.uid,
        {
          fullNameAr: editingUser.fullNameAr,
          fullNameEn: editingUser.fullNameEn,
          phone: editingUser.phone,
          jobTitle: editingUser.jobTitle,
          avatarUrl: editingUser.avatarUrl,
          roleId: editingUser.roleId,
          customPermissions: editingUser.customPermissions,
          deniedPermissions: editingUser.deniedPermissions,
          status: editingUser.status,
        },
        isTargetOwner
      );
      await recordFirestoreAuditLog({
        userId: firebaseUser.uid,
        userName: currentProfile?.fullNameEn || firebaseUser.email || 'Super Admin',
        action: 'update_user',
        resource: 'users',
        resourceId: editingUser.uid,
        description: `Updated user ${editingUser.email} (role: ${editingUser.roleId}, status: ${editingUser.status})`,
      });
      showToast(lang === 'ar' ? 'تم تحديث بيانات وصلاحيات المستخدم.' : 'User updated successfully.');
      setEditingUser(null);
      loadData();
    } catch {
      showToast(lang === 'ar' ? 'تعذر تحديث المستخدم.' : 'Failed to update user.', 'error');
    }
  };

  const handleToggleStatus = async (user: UserProfile) => {
    if (!firebaseUser) return;
    if (user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      showToast(lang === 'ar' ? 'لا يمكن تعطيل حساب المدير الرئيسي.' : 'Super Admin cannot be disabled.', 'error');
      return;
    }
    const nextStatus: UserAccountStatus = user.status === 'active' ? 'disabled' : 'active';
    await updateUserAccess(user.uid, { ...user, status: nextStatus }, false);
    await recordFirestoreAuditLog({
      userId: firebaseUser.uid,
      userName: currentProfile?.fullNameEn || 'Super Admin',
      action: nextStatus === 'disabled' ? 'disable_user' : 'activate_user',
      resource: 'users',
      resourceId: user.uid,
      description: `Changed status of ${user.email} to ${nextStatus}`,
    });
    showToast(
      nextStatus === 'disabled'
        ? lang === 'ar' ? 'تم تعطيل الحساب.' : 'Account disabled.'
        : lang === 'ar' ? 'تم تفعيل الحساب.' : 'Account activated.'
    );
    loadData();
  };

  const handleResetEmail = async (email: string) => {
    try {
      await triggerPasswordResetEmail(email);
      showToast(
        lang === 'ar'
          ? `تم إرسال رابط تعيين كلمة المرور إلى ${email}`
          : `Password reset email sent to ${email}`
      );
    } catch {
      showToast(
        lang === 'ar'
          ? 'تأكد من إنشاء حساب هذا البريد في Firebase Authentication وتفعيل مزود البريد/كلمة المرور.'
          : 'Make sure this email exists in Firebase Auth and Email/Password provider is enabled.',
        'error'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            {lang === 'ar' ? 'إدارة المستخدمين والصلاحيات' : 'User Management'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'ar'
              ? 'متاح للمدير الرئيسي فقط · تُنشأ الدعوات دون استبدال جلستك الحالية.'
              : 'Super Admin only · Invitations preserve your active admin session.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#053E2F]"
        >
          <Plus className="h-4 w-4" />
          <span>{lang === 'ar' ? 'إضافة مستخدم جديد' : 'Add New User'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 w-fit">
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'users' ? 'bg-[#064E3B] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {lang === 'ar' ? 'المستخدمون' : 'Users'} ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('invitations')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
            tab === 'invitations' ? 'bg-[#064E3B] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {lang === 'ar' ? 'الدعوات' : 'Invitations'} ({invitations.length})
        </button>
      </div>

      {tab === 'users' ? (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث بالاسم أو البريد أو الهاتف...' : 'Search name, email, or phone...'}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 ps-9 pe-3 text-sm"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">{lang === 'ar' ? 'كل الأدوار' : 'All Roles'}</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{lang === 'ar' ? r.nameAr : r.nameEn}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">{lang === 'ar' ? 'كل الحالات' : 'All Statuses'}</option>
              <option value="active">{lang === 'ar' ? 'نشط' : 'Active'}</option>
              <option value="disabled">{lang === 'ar' ? 'معطل' : 'Disabled'}</option>
            </select>
          </div>

          {/* Users Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F3F4F6]/80 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'المستخدم' : 'User'}</th>
                    <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'المسمى الوظيفي' : 'Job Title'}</th>
                    <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'الدور' : 'Role'}</th>
                    <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'آخر دخول' : 'Last Login'}</th>
                    <th className="py-3 px-3 text-end font-semibold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={6} className="py-10 text-center text-xs text-slate-500">...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                        {lang === 'ar' ? 'لا يوجد مستخدمون مطابقون.' : 'No users found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const roleDef = roleMap.get(u.roleId);
                      const isOwner = u.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
                      return (
                        <tr key={u.uid} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <SmartImage
                                src={u.avatarUrl}
                                alt={u.fullNameEn}
                                className="h-9 w-9 rounded-full object-cover shrink-0 border border-slate-200"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-[#0F172A] truncate flex items-center gap-1.5">
                                  <span>{lang === 'ar' ? u.fullNameAr : u.fullNameEn}</span>
                                  {isOwner && <ShieldCheck className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />}
                                </div>
                                <div className="text-xs text-slate-500 truncate" dir="ltr">
                                  {u.email} {u.phone ? `· ${u.phone}` : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-600">{u.jobTitle || '—'}</td>
                          <td className="py-3 px-3 text-xs font-semibold text-[#064E3B]">
                            {roleDef ? (lang === 'ar' ? roleDef.nameAr : roleDef.nameEn) : u.roleId}
                          </td>
                          <td className="py-3 px-3 text-xs font-semibold">
                            <span className={u.status === 'active' ? 'text-[#064E3B]' : 'text-red-600'}>
                              {u.status === 'active'
                                ? lang === 'ar' ? 'نشط' : 'Active'
                                : lang === 'ar' ? 'معطل' : 'Disabled'}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-tech text-xs text-slate-500 whitespace-nowrap">
                            {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}
                          </td>
                          <td className="py-3 px-3 text-end whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleResetEmail(u.email)}
                              title={lang === 'ar' ? 'إرسال رابط إعادة تعيين كلمة المرور' : 'Send password reset email'}
                              className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#064E3B]"
                            >
                              <Mail className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingUser(u)}
                              className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#064E3B]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            {!isOwner && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(u)}
                                  title={u.status === 'active' ? 'Disable' : 'Activate'}
                                  className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-amber-50 hover:text-amber-700"
                                >
                                  {u.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget({ kind: 'user', id: u.uid, label: u.email })}
                                  className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F3F4F6]/80 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'المدعو' : 'Invitee'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'الدور' : 'Role'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'ينتهي في' : 'Expires'}</th>
                  <th className="py-3 px-3 text-end font-semibold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invitations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-500">
                      {lang === 'ar' ? 'لا توجد دعوات مسجلة.' : 'No invitations found.'}
                    </td>
                  </tr>
                ) : (
                  invitations.map((inv) => {
                    const roleDef = roleMap.get(inv.roleId);
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0F172A]">{lang === 'ar' ? inv.fullNameAr : inv.fullNameEn}</div>
                          <div className="text-xs text-slate-500" dir="ltr">{inv.email}</div>
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-[#064E3B]">
                          {roleDef ? (lang === 'ar' ? roleDef.nameAr : roleDef.nameEn) : inv.roleId}
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold capitalize text-slate-700">{inv.status}</td>
                        <td className="py-3 px-3 font-tech text-xs text-slate-500">
                          {new Date(inv.expiresAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-3 text-end whitespace-nowrap">
                          {inv.status === 'pending' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await revokeInvitation(inv.id);
                                showToast(lang === 'ar' ? 'تم إلغاء الدعوة.' : 'Invitation revoked.');
                                loadData();
                              }}
                              className="text-xs font-semibold text-amber-700 hover:underline me-3"
                            >
                              {lang === 'ar' ? 'إلغاء' : 'Revoke'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ kind: 'invite', id: inv.id, label: inv.email })}
                            className="inline-flex rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={handleCreateInvite}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {lang === 'ar' ? 'دعوة مستخدم جديد' : 'Invite New User'}
              </h3>
              <button type="button" onClick={() => setShowInviteModal(false)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required placeholder={lang === 'ar' ? 'الاسم الكامل بالعربية' : 'Full Name (AR)'} value={inviteForm.fullNameAr} onChange={(e) => setInviteForm({ ...inviteForm, fullNameAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required dir="ltr" placeholder="Full Name (EN)" value={inviteForm.fullNameEn} onChange={(e) => setInviteForm({ ...inviteForm, fullNameEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required type="email" dir="ltr" placeholder="Email Address" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input dir="ltr" placeholder={lang === 'ar' ? 'رقم الهاتف' : 'Phone'} value={inviteForm.phone} onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
                <input placeholder={lang === 'ar' ? 'المسمى الوظيفي' : 'Job Title'} value={inviteForm.jobTitle} onChange={(e) => setInviteForm({ ...inviteForm, jobTitle: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={inviteForm.roleId} onChange={(e) => setInviteForm({ ...inviteForm, roleId: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {assignableRoles.map((r) => (
                    <option key={r.id} value={r.id}>{lang === 'ar' ? r.nameAr : r.nameEn}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <h4 className="text-sm font-bold text-[#0F172A]">
                  {lang === 'ar' ? 'تخصيص الصلاحيات الإضافية / الممنوعة' : 'Custom / Denied Permission Overrides'}
                </h4>
                <PermissionMatrix
                  mode="user_override"
                  selectedPermissions={inviteForm.customPermissions}
                  deniedPermissions={inviteForm.deniedPermissions}
                  onChange={(customPermissions, deniedPermissions) =>
                    setInviteForm({
                      ...inviteForm,
                      customPermissions,
                      deniedPermissions: deniedPermissions || [],
                    })
                  }
                />
              </div>
            </div>
            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button type="button" onClick={() => setShowInviteModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">
                {lang === 'ar' ? 'إنشاء الدعوة' : 'Create Invitation'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/70 p-4">
          <form
            onSubmit={handleSaveUserEdit}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h3 className="text-lg font-bold text-[#0F172A]">
                {lang === 'ar' ? 'تعديل المستخدم وصلاحياته' : 'Edit User & Permissions'}
              </h3>
              <button type="button" onClick={() => setEditingUser(null)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input required value={editingUser.fullNameAr} onChange={(e) => setEditingUser({ ...editingUser, fullNameAr: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input required dir="ltr" value={editingUser.fullNameEn} onChange={(e) => setEditingUser({ ...editingUser, fullNameEn: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input dir="ltr" placeholder="Phone" value={editingUser.phone || ''} onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-tech" />
                <input placeholder="Job Title" value={editingUser.jobTitle || ''} onChange={(e) => setEditingUser({ ...editingUser, jobTitle: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                {editingUser.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && (
                  <>
                    <select value={editingUser.roleId} onChange={(e) => setEditingUser({ ...editingUser, roleId: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                      {assignableRoles.map((r) => (
                        <option key={r.id} value={r.id}>{lang === 'ar' ? r.nameAr : r.nameEn}</option>
                      ))}
                    </select>
                    <select value={editingUser.status} onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as UserAccountStatus })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                      <option value="active">{lang === 'ar' ? 'نشط' : 'Active'}</option>
                      <option value="disabled">{lang === 'ar' ? 'معطل' : 'Disabled'}</option>
                    </select>
                  </>
                )}
              </div>

              {editingUser.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && (
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <h4 className="text-sm font-bold text-[#0F172A]">
                    {lang === 'ar' ? 'تخصيص الصلاحيات لهذا المستخدم' : 'Per-User Permission Overrides'}
                  </h4>
                  <PermissionMatrix
                    mode="user_override"
                    selectedPermissions={editingUser.customPermissions}
                    deniedPermissions={editingUser.deniedPermissions}
                    onChange={(customPermissions, deniedPermissions) =>
                      setEditingUser({
                        ...editingUser,
                        customPermissions,
                        deniedPermissions: deniedPermissions || [],
                      })
                    }
                  />
                </div>
              )}
            </div>
            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button type="button" onClick={() => setEditingUser(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button type="submit" className="rounded-lg bg-[#064E3B] px-5 py-2 text-sm font-semibold text-white">
                {lang === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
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
          if (deleteTarget.kind === 'user') {
            await deleteUserDocument(deleteTarget.id);
          } else {
            await deleteInvitation(deleteTarget.id);
          }
          await recordFirestoreAuditLog({
            userId: firebaseUser.uid,
            userName: currentProfile?.fullNameEn || 'Super Admin',
            action: `delete_${deleteTarget.kind}`,
            resource: deleteTarget.kind === 'user' ? 'users' : 'invitations',
            resourceId: deleteTarget.id,
            description: `Deleted ${deleteTarget.kind} (${deleteTarget.label})`,
          });
          setDeleteTarget(null);
          showToast(lang === 'ar' ? 'تم الحذف بنجاح.' : 'Deleted successfully.');
          loadData();
        }}
      />
    </div>
  );
};
