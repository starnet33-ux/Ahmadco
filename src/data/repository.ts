import type { AdminAccount, AppDatabase, AuditLog } from '../types';
import {
  createInitialDatabase,
  demoBrands,
  demoCategories,
  demoPosts,
  demoProducts,
  demoProjects,
  demoServices,
} from './seedData';

const DB_KEY = 'ahmedou_energy_db_v1';
const ADMIN_KEY = 'ahmedou_energy_admin_account_v1';
const SESSION_KEY = 'ahmedou_energy_admin_session_v1';

export function loadDatabase(): AppDatabase {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seeded = createInitialDatabase();
      saveDatabase(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<AppDatabase>;
    const fallback = createInitialDatabase();
    return {
      products: parsed.products ?? fallback.products,
      categories: parsed.categories ?? fallback.categories,
      brands: parsed.brands ?? fallback.brands,
      services: parsed.services ?? fallback.services,
      projects: parsed.projects ?? fallback.projects,
      posts: parsed.posts ?? fallback.posts,
      testimonials: parsed.testimonials ?? [],
      messages: parsed.messages ?? [],
      quotations: parsed.quotations ?? [],
      banners: parsed.banners ?? fallback.banners,
      about: parsed.about ?? fallback.about,
      settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
      auditLogs: parsed.auditLogs ?? [],
      demoSeeded: parsed.demoSeeded ?? false,
    };
  } catch {
    return createInitialDatabase();
  }
}

export function saveDatabase(db: AppDatabase): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist database:', err);
  }
}

export function appendAuditLog(
  logs: AuditLog[],
  entry: Omit<AuditLog, 'id' | 'timestamp'>
): AuditLog[] {
  const newLog: AuditLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  return [newLog, ...logs].slice(0, 200);
}

export function seedDemoIntoDatabase(db: AppDatabase): AppDatabase {
  const mergeById = <T extends { id: string }>(existing: T[], incoming: T[]): T[] => {
    const ids = new Set(existing.map((i) => i.id));
    return [...existing, ...incoming.filter((i) => !ids.has(i.id))];
  };
  return {
    ...db,
    categories: mergeById(db.categories, demoCategories),
    brands: mergeById(db.brands, demoBrands),
    products: mergeById(db.products, demoProducts),
    services: mergeById(db.services, demoServices),
    projects: mergeById(db.projects, demoProjects),
    posts: mergeById(db.posts, demoPosts),
    demoSeeded: true,
  };
}

export function clearDemoFromDatabase(db: AppDatabase): AppDatabase {
  return {
    ...db,
    categories: db.categories.filter((c) => !c.isDemo),
    brands: db.brands.filter((b) => !b.isDemo),
    products: db.products.filter((p) => !p.isDemo),
    services: db.services.filter((s) => !s.isDemo),
    projects: db.projects.filter((p) => !p.isDemo),
    posts: db.posts.filter((p) => !p.isDemo),
    demoSeeded: false,
  };
}

export function generateSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || `item-${Date.now()}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Local Admin Authentication (zero hardcoded passwords — hashed via Web Crypto SHA-256)
export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}::${password}`);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function loadAdminAccount(): AdminAccount | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? (JSON.parse(raw) as AdminAccount) : null;
  } catch {
    return null;
  }
}

export function saveAdminAccount(account: AdminAccount): void {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(account));
}

export interface AdminSession {
  email: string;
  displayName: string;
  role: 'admin';
  loggedInAt: string;
}

export function loadAdminSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSession | null): void {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const serialized = JSON.stringify(session);
    sessionStorage.setItem(SESSION_KEY, serialized);
    localStorage.setItem(SESSION_KEY, serialized);
  } catch {
    // ignore
  }
}

// Safe CSV export helper with formula-injection protection
export function exportToCsv(filename: string, headers: string[], rows: (string | number | undefined | null)[][]): void {
  const sanitizeCell = (val: string | number | undefined | null): string => {
    let str = val === undefined || val === null ? '' : String(val);
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(sanitizeCell).join(','),
    ...rows.map((row) => row.map(sanitizeCell).join(',')),
  ].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
