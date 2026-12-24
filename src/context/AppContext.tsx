import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { applyLanguageDirection } from '../i18n';
import {
  appendAuditLog,
  clearDemoFromDatabase,
  generateId,
  hashPassword,
  loadAdminAccount,
  loadAdminSession,
  loadDatabase,
  saveAdminAccount,
  saveAdminSession,
  saveDatabase,
  seedDemoIntoDatabase,
  type AdminSession,
} from '../data/repository';
import type {
  AboutContent,
  AppDatabase,
  BannerItem,
  BlogPost,
  Brand,
  Category,
  ContactMessage,
  InquiryStatus,
  Language,
  Product,
  ProjectItem,
  QuotationRequest,
  ServiceItem,
  SiteSettings,
  Testimonial,
} from '../types';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextValue {
  lang: Language;
  setLanguage: (lang: Language) => void;
  db: AppDatabase;
  hasDemoData: boolean;
  // Admin Auth
  hasAdminAccount: boolean;
  adminSession: AdminSession | null;
  setupAdminAccount: (displayName: string, email: string, password: string) => Promise<void>;
  signInAdmin: (email: string, password: string) => Promise<boolean>;
  resetAdminPassword: (email: string, newPassword: string) => Promise<boolean>;
  signOutAdmin: () => void;
  // Toasts
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  // Public Inquiry Submissions
  submitContactMessage: (payload: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => void;
  submitQuotationRequest: (payload: Omit<QuotationRequest, 'id' | 'status' | 'createdAt'>) => void;
  // Admin CRUD Operations
  upsertProduct: (product: Omit<Product, 'createdAt' | 'updatedAt'> & Partial<Pick<Product, 'createdAt' | 'updatedAt'>>) => void;
  deleteProduct: (id: string) => void;
  upsertCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  upsertBrand: (brand: Brand) => void;
  deleteBrand: (id: string) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  upsertProject: (project: ProjectItem) => void;
  deleteProject: (id: string) => void;
  upsertPost: (post: BlogPost) => void;
  deletePost: (id: string) => void;
  upsertTestimonial: (testimonial: Testimonial) => void;
  deleteTestimonial: (id: string) => void;
  upsertBanner: (banner: BannerItem) => void;
  deleteBanner: (id: string) => void;
  updateAbout: (about: AboutContent) => void;
  updateSettings: (settings: SiteSettings) => void;
  updateMessageStatus: (id: string, status: InquiryStatus, notes?: string) => void;
  deleteMessage: (id: string) => void;
  updateQuotationStatus: (id: string, status: InquiryStatus, notes?: string) => void;
  deleteQuotation: (id: string) => void;
  importDemoData: () => void;
  removeDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();
  const [lang, setLangState] = useState<Language>(i18n.language === 'en' ? 'en' : 'ar');
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => loadAdminSession());
  const [hasAdminAccount, setHasAdminAccount] = useState<boolean>(() => Boolean(loadAdminAccount()));
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    saveDatabase(db);
  }, [db]);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setLanguage = useCallback(
    (next: Language) => {
      setLangState(next);
      i18n.changeLanguage(next);
      applyLanguageDirection(next);
    },
    [i18n]
  );

  const actorEmail = adminSession?.email || 'admin@local';

  const setupAdminAccount = useCallback(
    async (displayName: string, email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const passwordHash = await hashPassword(password, normalized);
      saveAdminAccount({
        displayName: displayName.trim(),
        email: normalized,
        passwordHash,
        role: 'admin',
        createdAt: new Date().toISOString(),
      });
      const session: AdminSession = {
        email: normalized,
        displayName: displayName.trim(),
        role: 'admin',
        loggedInAt: new Date().toISOString(),
      };
      saveAdminSession(session);
      setHasAdminAccount(true);
      setAdminSession(session);
      setDb((prev) => ({
        ...prev,
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail: normalized,
          action: 'login',
          entity: 'admin',
          summaryAr: 'إنشاء حساب المدير الأول وتسجيل الدخول',
          summaryEn: 'Created first admin account and signed in',
        }),
      }));
    },
    []
  );

  const signInAdmin = useCallback(async (email: string, password: string): Promise<boolean> => {
    const account = loadAdminAccount();
    if (!account) return false;
    const normalized = email.trim().toLowerCase();
    const candidateHash = await hashPassword(password, normalized);
    if (normalized !== account.email || candidateHash !== account.passwordHash) {
      return false;
    }
    const session: AdminSession = {
      email: account.email,
      displayName: account.displayName,
      role: 'admin',
      loggedInAt: new Date().toISOString(),
    };
    saveAdminSession(session);
    setAdminSession(session);
    setDb((prev) => ({
      ...prev,
      auditLogs: appendAuditLog(prev.auditLogs, {
        actorEmail: account.email,
        action: 'login',
        entity: 'admin',
        summaryAr: 'تسجيل دخول إلى لوحة التحكم',
        summaryEn: 'Signed in to admin dashboard',
      }),
    }));
    return true;
  }, []);

  const resetAdminPassword = useCallback(async (email: string, newPassword: string): Promise<boolean> => {
    const account = loadAdminAccount();
    if (!account) return false;
    const normalized = email.trim().toLowerCase();
    if (normalized !== account.email) return false;
    const newHash = await hashPassword(newPassword, normalized);
    saveAdminAccount({ ...account, passwordHash: newHash });
    return true;
  }, []);

  const signOutAdmin = useCallback(() => {
    const email = adminSession?.email || 'admin@local';
    saveAdminSession(null);
    setAdminSession(null);
    setDb((prev) => ({
      ...prev,
      auditLogs: appendAuditLog(prev.auditLogs, {
        actorEmail: email,
        action: 'logout',
        entity: 'admin',
        summaryAr: 'تسجيل خروج من لوحة التحكم',
        summaryEn: 'Signed out from admin dashboard',
      }),
    }));
  }, [adminSession]);

  const submitContactMessage = useCallback((payload: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => {
    const entry: ContactMessage = {
      ...payload,
      id: generateId('msg'),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, messages: [entry, ...prev.messages] }));
  }, []);

  const submitQuotationRequest = useCallback((payload: Omit<QuotationRequest, 'id' | 'status' | 'createdAt'>) => {
    const entry: QuotationRequest = {
      ...payload,
      id: generateId('qt'),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, quotations: [entry, ...prev.quotations] }));
  }, []);

  const upsertProduct = useCallback(
    (product: Omit<Product, 'createdAt' | 'updatedAt'> & Partial<Pick<Product, 'createdAt' | 'updatedAt'>>) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        const full: Product = {
          ...product,
          createdAt: product.createdAt || now,
          updatedAt: now,
        };
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === product.id ? full : p))
            : [full, ...prev.products],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'products',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} المنتج: ${product.nameAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} product: ${product.nameEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setDb((prev) => {
        const target = prev.products.find((p) => p.id === id);
        return {
          ...prev,
          products: prev.products.filter((p) => p.id !== id),
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: 'delete',
            entity: 'products',
            summaryAr: `حذف المنتج: ${target?.nameAr || id}`,
            summaryEn: `Deleted product: ${target?.nameEn || id}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const upsertCategory = useCallback(
    (category: Category) => {
      setDb((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === category.id ? category : c))
            : [...prev.categories, category],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'categories',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} التصنيف: ${category.nameAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} category: ${category.nameEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'categories',
          summaryAr: `حذف التصنيف (${id})`,
          summaryEn: `Deleted category (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertBrand = useCallback(
    (brand: Brand) => {
      setDb((prev) => {
        const exists = prev.brands.some((b) => b.id === brand.id);
        return {
          ...prev,
          brands: exists ? prev.brands.map((b) => (b.id === brand.id ? brand : b)) : [...prev.brands, brand],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'brands',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} العلامة التجارية: ${brand.nameAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} brand: ${brand.nameEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteBrand = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        brands: prev.brands.filter((b) => b.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'brands',
          summaryAr: `حذف العلامة التجارية (${id})`,
          summaryEn: `Deleted brand (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertService = useCallback(
    (service: ServiceItem) => {
      setDb((prev) => {
        const exists = prev.services.some((s) => s.id === service.id);
        return {
          ...prev,
          services: exists
            ? prev.services.map((s) => (s.id === service.id ? service : s))
            : [...prev.services, service],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'services',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} الخدمة: ${service.titleAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} service: ${service.titleEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteService = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'services',
          summaryAr: `حذف خدمة (${id})`,
          summaryEn: `Deleted service (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertProject = useCallback(
    (project: ProjectItem) => {
      setDb((prev) => {
        const exists = prev.projects.some((p) => p.id === project.id);
        return {
          ...prev,
          projects: exists
            ? prev.projects.map((p) => (p.id === project.id ? project : p))
            : [project, ...prev.projects],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'projects',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} المشروع: ${project.titleAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} project: ${project.titleEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'projects',
          summaryAr: `حذف مشروع (${id})`,
          summaryEn: `Deleted project (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertPost = useCallback(
    (post: BlogPost) => {
      setDb((prev) => {
        const exists = prev.posts.some((p) => p.id === post.id);
        return {
          ...prev,
          posts: exists ? prev.posts.map((p) => (p.id === post.id ? post : p)) : [post, ...prev.posts],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'posts',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} المقال: ${post.titleAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} article: ${post.titleEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deletePost = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'posts',
          summaryAr: `حذف مقال (${id})`,
          summaryEn: `Deleted article (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertTestimonial = useCallback(
    (testimonial: Testimonial) => {
      setDb((prev) => {
        const exists = prev.testimonials.some((t) => t.id === testimonial.id);
        return {
          ...prev,
          testimonials: exists
            ? prev.testimonials.map((t) => (t.id === testimonial.id ? testimonial : t))
            : [testimonial, ...prev.testimonials],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'testimonials',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} رأي عميل: ${testimonial.clientNameAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} testimonial: ${testimonial.clientNameEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteTestimonial = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'delete',
          entity: 'testimonials',
          summaryAr: `حذف رأي عميل (${id})`,
          summaryEn: `Deleted testimonial (${id})`,
        }),
      }));
    },
    [actorEmail]
  );

  const upsertBanner = useCallback(
    (banner: BannerItem) => {
      setDb((prev) => {
        const exists = prev.banners.some((b) => b.id === banner.id);
        return {
          ...prev,
          banners: exists
            ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
            : [...prev.banners, banner],
          auditLogs: appendAuditLog(prev.auditLogs, {
            actorEmail,
            action: exists ? 'update' : 'create',
            entity: 'banners',
            summaryAr: `${exists ? 'تعديل' : 'إضافة'} البانر: ${banner.titleAr}`,
            summaryEn: `${exists ? 'Updated' : 'Created'} banner: ${banner.titleEn}`,
          }),
        };
      });
    },
    [actorEmail]
  );

  const deleteBanner = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        banners: prev.banners.filter((b) => b.id !== id),
      }));
    },
    []
  );

  const updateAbout = useCallback(
    (about: AboutContent) => {
      setDb((prev) => ({
        ...prev,
        about,
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'update',
          entity: 'about',
          summaryAr: 'تحديث محتوى صفحة من نحن',
          summaryEn: 'Updated About Us page content',
        }),
      }));
    },
    [actorEmail]
  );

  const updateSettings = useCallback(
    (settings: SiteSettings) => {
      setDb((prev) => ({
        ...prev,
        settings,
        auditLogs: appendAuditLog(prev.auditLogs, {
          actorEmail,
          action: 'settings',
          entity: 'settings',
          summaryAr: 'تحديث إعدادات الموقع والاتصال وSEO',
          summaryEn: 'Updated site settings, contact info, and SEO',
        }),
      }));
    },
    [actorEmail]
  );

  const updateMessageStatus = useCallback(
    (id: string, status: InquiryStatus, notes?: string) => {
      setDb((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, status, notes: notes ?? m.notes } : m)),
      }));
    },
    []
  );

  const deleteMessage = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  }, []);

  const updateQuotationStatus = useCallback(
    (id: string, status: InquiryStatus, notes?: string) => {
      setDb((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) => (q.id === id ? { ...q, status, notes: notes ?? q.notes } : q)),
      }));
    },
    []
  );

  const deleteQuotation = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      quotations: prev.quotations.filter((q) => q.id !== id),
    }));
  }, []);

  const importDemoData = useCallback(() => {
    setDb((prev) => ({
      ...seedDemoIntoDatabase(prev),
      auditLogs: appendAuditLog(prev.auditLogs, {
        actorEmail,
        action: 'seed',
        entity: 'system',
        summaryAr: 'استيراد البيانات التجريبية للمعاينة',
        summaryEn: 'Imported demo sample data',
      }),
    }));
  }, [actorEmail]);

  const removeDemoData = useCallback(() => {
    setDb((prev) => ({
      ...clearDemoFromDatabase(prev),
      auditLogs: appendAuditLog(prev.auditLogs, {
        actorEmail,
        action: 'clear',
        entity: 'system',
        summaryAr: 'حذف كافة البيانات التجريبية',
        summaryEn: 'Removed all demo sample data',
      }),
    }));
  }, [actorEmail]);

  const hasDemoData =
    db.products.some((p) => p.isDemo) ||
    db.categories.some((c) => c.isDemo) ||
    db.projects.some((p) => p.isDemo) ||
    db.posts.some((p) => p.isDemo) ||
    db.services.some((s) => s.isDemo);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLanguage,
        db,
        hasDemoData,
        hasAdminAccount,
        adminSession,
        setupAdminAccount,
        signInAdmin,
        resetAdminPassword,
        signOutAdmin,
        toasts,
        showToast,
        dismissToast,
        submitContactMessage,
        submitQuotationRequest,
        upsertProduct,
        deleteProduct,
        upsertCategory,
        deleteCategory,
        upsertBrand,
        deleteBrand,
        upsertService,
        deleteService,
        upsertProject,
        deleteProject,
        upsertPost,
        deletePost,
        upsertTestimonial,
        deleteTestimonial,
        upsertBanner,
        deleteBanner,
        updateAbout,
        updateSettings,
        updateMessageStatus,
        deleteMessage,
        updateQuotationStatus,
        deleteQuotation,
        importDemoData,
        removeDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
