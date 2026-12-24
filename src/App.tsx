import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { AboutPage } from './pages/public/AboutPage';
import { BlogPage } from './pages/public/BlogPage';
import { BlogDetailPage } from './pages/public/BlogDetailPage';
import { CalculatorPage } from './pages/public/CalculatorPage';
import { ContactPage } from './pages/public/ContactPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Lazy load Admin bundle for optimal public site speed
const AdminLoginPage = React.lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = React.lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = React.lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminTaxonomyPage = React.lazy(() =>
  import('./pages/admin/AdminTaxonomyPage').then((m) => ({ default: m.AdminTaxonomyPage }))
);
const AdminContentPage = React.lazy(() =>
  import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage }))
);
const AdminInquiriesPage = React.lazy(() =>
  import('./pages/admin/AdminInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminSettingsPage = React.lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminAuditLogsPage = React.lazy(() =>
  import('./pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);
const AdminUsersPage = React.lazy(() =>
  import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminRolesPage = React.lazy(() =>
  import('./pages/admin/AdminRolesPage').then((m) => ({ default: m.AdminRolesPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="flex min-h-[50vh] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#064E3B] border-t-transparent" />
  </div>
);

const LangSyncGuard: React.FC = () => {
  const { lang: routeLang } = useParams<{ lang: string }>();
  const { lang, setLanguage } = useApp();

  useEffect(() => {
    if ((routeLang === 'ar' || routeLang === 'en') && routeLang !== lang) {
      setLanguage(routeLang);
    }
  }, [routeLang, lang, setLanguage]);

  if (routeLang !== 'ar' && routeLang !== 'en') {
    return <Navigate to={`/${lang}`} replace />;
  }

  return <PublicLayout />;
};

const RootRedirect: React.FC = () => {
  const { lang } = useApp();
  return <Navigate to={`/${lang}`} replace />;
};

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route path="/" element={<RootRedirect />} />

              {/* Admin Auth & Protected Dashboard */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route
                  path="products"
                  element={
                    <ProtectedRoute resource="products">
                      <AdminProductsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="taxonomy"
                  element={
                    <ProtectedRoute anyOf={[{ resource: 'categories' }, { resource: 'brands' }]}>
                      <AdminTaxonomyPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="content"
                  element={
                    <ProtectedRoute
                      anyOf={[
                        { resource: 'services' },
                        { resource: 'projects' },
                        { resource: 'posts' },
                        { resource: 'banners' },
                        { resource: 'pages' },
                        { resource: 'testimonials' },
                      ]}
                    >
                      <AdminContentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="inquiries"
                  element={
                    <ProtectedRoute anyOf={[{ resource: 'quotations' }, { resource: 'messages' }]}>
                      <AdminInquiriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute resource="settings">
                      <AdminSettingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="users"
                  element={
                    <ProtectedRoute superAdminOnly>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="roles"
                  element={
                    <ProtectedRoute superAdminOnly>
                      <AdminRolesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs"
                  element={
                    <ProtectedRoute superAdminOnly>
                      <AdminAuditLogsPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Localized Public Routes (/ar and /en) */}
              <Route path="/:lang" element={<LangSyncGuard />}>
                <Route index element={<HomePage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/:slug" element={<ProductDetailPage />} />
                <Route path="services" element={<ServicesPage />} />
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:slug" element={<BlogDetailPage />} />
                <Route path="calculator" element={<CalculatorPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Friendly direct-path redirects */}
              <Route path="/products" element={<Navigate to="/ar/products" replace />} />
              <Route path="/services" element={<Navigate to="/ar/services" replace />} />
              <Route path="/projects" element={<Navigate to="/ar/projects" replace />} />
              <Route path="/about" element={<Navigate to="/ar/about" replace />} />
              <Route path="/blog" element={<Navigate to="/ar/blog" replace />} />
              <Route path="/calculator" element={<Navigate to="/ar/calculator" replace />} />
              <Route path="/contact" element={<Navigate to="/ar/contact" replace />} />
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  );
}
