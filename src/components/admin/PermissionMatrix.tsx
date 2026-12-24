import React from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PERMISSION_ACTIONS,
  PERMISSION_RESOURCES,
  type ResourceMatrixMeta,
} from '../../lib/permissions';

interface PermissionMatrixProps {
  selectedPermissions: string[];
  deniedPermissions?: string[];
  mode?: 'role' | 'user_override';
  disabled?: boolean;
  onChange: (nextSelected: string[], nextDenied?: string[]) => void;
}

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  selectedPermissions,
  deniedPermissions = [],
  mode = 'role',
  disabled = false,
  onChange,
}) => {
  const { lang } = useApp();
  const grantedSet = new Set(selectedPermissions);
  const deniedSet = new Set(deniedPermissions);

  const togglePermission = (key: string) => {
    if (disabled) return;
    if (mode === 'role') {
      const next = new Set(grantedSet);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      onChange(Array.from(next));
    } else {
      // Cycle: neutral -> granted -> denied -> neutral
      const nextGrant = new Set(grantedSet);
      const nextDeny = new Set(deniedSet);
      if (nextGrant.has(key)) {
        nextGrant.delete(key);
        nextDeny.add(key);
      } else if (nextDeny.has(key)) {
        nextDeny.delete(key);
      } else {
        nextGrant.add(key);
      }
      onChange(Array.from(nextGrant), Array.from(nextDeny));
    }
  };

  const selectAllRow = (res: ResourceMatrixMeta) => {
    if (disabled || res.superAdminOnly) return;
    const nextGrant = new Set(grantedSet);
    const nextDeny = new Set(deniedSet);
    for (const act of res.actions) {
      const k = `${res.key}.${act}`;
      nextGrant.add(k);
      nextDeny.delete(k);
    }
    onChange(Array.from(nextGrant), mode === 'user_override' ? Array.from(nextDeny) : undefined);
  };

  const clearRow = (res: ResourceMatrixMeta) => {
    if (disabled || res.superAdminOnly) return;
    const nextGrant = new Set(grantedSet);
    const nextDeny = new Set(deniedSet);
    for (const act of res.actions) {
      const k = `${res.key}.${act}`;
      nextGrant.delete(k);
      nextDeny.delete(k);
    }
    onChange(Array.from(nextGrant), mode === 'user_override' ? Array.from(nextDeny) : undefined);
  };

  return (
    <div className="space-y-3">
      {mode === 'user_override' && (
        <p className="text-xs text-slate-600">
          {lang === 'ar'
            ? 'انقر على المربع للتبديل: افتراضي (فارغ) ← منح إضافي (أخضر) ← منع صريح (أحمر، وتكون الأولوية للمنع عند التعارض).'
            : 'Click any cell to cycle: Inherited (empty) → Extra Grant (green) → Explicit Deny (red; deny always takes precedence).'}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-xs">
          <thead className="bg-[#F3F4F6] border-b border-slate-200 text-[#0F172A]">
            <tr>
              <th className="py-3 px-3 text-start font-bold min-w-[170px]">
                {lang === 'ar' ? 'القسم' : 'Resource'}
              </th>
              {PERMISSION_ACTIONS.map((act) => (
                <th key={act.key} className="py-3 px-2 text-center font-semibold whitespace-nowrap">
                  {lang === 'ar' ? act.labelAr : act.labelEn}
                </th>
              ))}
              {!disabled && (
                <th className="py-3 px-2 text-center font-semibold whitespace-nowrap">
                  {lang === 'ar' ? 'سريع' : 'Quick'}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {PERMISSION_RESOURCES.map((res) => {
              const lockedRow = disabled || Boolean(res.superAdminOnly);
              return (
                <tr key={res.key} className={res.superAdminOnly ? 'bg-slate-50/80' : 'hover:bg-slate-50/60'}>
                  <td className="py-2.5 px-3 font-semibold text-[#0F172A]">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{lang === 'ar' ? res.labelAr : res.labelEn}</span>
                      {res.superAdminOnly && (
                        <Lock className="h-3 w-3 text-amber-600" />
                      )}
                    </span>
                  </td>

                  {PERMISSION_ACTIONS.map((act) => {
                    const supported = res.actions.includes(act.key);
                    const key = `${res.key}.${act.key}`;
                    if (!supported) {
                      return (
                        <td key={act.key} className="py-2.5 px-2 text-center text-slate-300">
                          —
                        </td>
                      );
                    }
                    const isGranted = grantedSet.has(key);
                    const isDenied = deniedSet.has(key);

                    return (
                      <td key={act.key} className="py-2.5 px-2 text-center">
                        {mode === 'role' ? (
                          <input
                            type="checkbox"
                            disabled={lockedRow}
                            checked={isGranted}
                            onChange={() => togglePermission(key)}
                            aria-label={`${res.labelEn} ${act.labelEn}`}
                            className="h-4 w-4 rounded border-slate-300 text-[#064E3B] accent-[#064E3B] disabled:opacity-40 cursor-pointer"
                          />
                        ) : (
                          <button
                            type="button"
                            disabled={lockedRow}
                            onClick={() => togglePermission(key)}
                            className={`h-6 w-6 rounded border text-[11px] font-bold transition-colors disabled:opacity-40 ${
                              isDenied
                                ? 'bg-red-600 border-red-700 text-white'
                                : isGranted
                                ? 'bg-[#064E3B] border-[#064E3B] text-white'
                                : 'bg-white border-slate-300 text-slate-400 hover:border-slate-500'
                            }`}
                            title={isDenied ? 'Denied' : isGranted ? 'Granted' : 'Default'}
                          >
                            {isDenied ? '×' : isGranted ? '✓' : ''}
                          </button>
                        )}
                      </td>
                    );
                  })}

                  {!disabled && (
                    <td className="py-2.5 px-2 text-center whitespace-nowrap">
                      {!res.superAdminOnly ? (
                        <div className="inline-flex gap-1.5 text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => selectAllRow(res)}
                            className="text-[#064E3B] hover:underline"
                          >
                            {lang === 'ar' ? 'الكل' : 'All'}
                          </button>
                          <span className="text-slate-300">|</span>
                          <button
                            type="button"
                            onClick={() => clearRow(res)}
                            className="text-slate-500 hover:text-red-600 hover:underline"
                          >
                            {lang === 'ar' ? 'مسح' : 'None'}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-700 font-medium">
                          {lang === 'ar' ? 'للمدير الرئيسي' : 'Owner only'}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
