import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider, RequireAdminAuth } from './context/AuthContext';
import { AdminDataProvider } from './context/AdminDataContext';
import { ScrollToTop } from './components/ScrollToTop';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Eagerly loaded landing page for fastest initial paint
import { HomePage } from './pages/public/HomePage';

// Lazy-loaded Public Pages (route-level code splitting)
const AboutPage = lazy(() =>
  import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const SubmitJigyasaPage = lazy(() =>
  import('./pages/public/SubmitJigyasaPage').then((m) => ({
    default: m.SubmitJigyasaPage,
  }))
);
const SubmitSuccessPage = lazy(() =>
  import('./pages/public/SubmitSuccessPage').then((m) => ({
    default: m.SubmitSuccessPage,
  }))
);
const FindSamadhanPage = lazy(() =>
  import('./pages/public/FindSamadhanPage').then((m) => ({
    default: m.FindSamadhanPage,
  }))
);
const SamadhanDetailPage = lazy(() =>
  import('./pages/public/SamadhanDetailPage').then((m) => ({
    default: m.SamadhanDetailPage,
  }))
);
const SabhiSamadhanPage = lazy(() =>
  import('./pages/public/SabhiSamadhanPage').then((m) => ({
    default: m.SabhiSamadhanPage,
  }))
);
const SabhiSamadhanDetailPage = lazy(() =>
  import('./pages/public/SabhiSamadhanDetailPage').then((m) => ({
    default: m.SabhiSamadhanDetailPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('./pages/public/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);

// Lazy-loaded Admin CMS Pages (kept completely out of public initial bundle)
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({
    default: m.AdminLoginPage,
  }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminSubmissionsPage = lazy(() =>
  import('./pages/admin/AdminSubmissionsPage').then((m) => ({
    default: m.AdminSubmissionsPage,
  }))
);
const AdminSubmissionDetailPage = lazy(() =>
  import('./pages/admin/AdminSubmissionDetailPage').then((m) => ({
    default: m.AdminSubmissionDetailPage,
  }))
);
const AdminSubmissionsPrintPage = lazy(() =>
  import('./pages/admin/AdminSubmissionsPrintPage').then((m) => ({
    default: m.AdminSubmissionsPrintPage,
  }))
);
const AdminSessionsPage = lazy(() =>
  import('./pages/admin/AdminSessionsPage').then((m) => ({
    default: m.AdminSessionsPage,
  }))
);
const AdminSessionFormPage = lazy(() =>
  import('./pages/admin/AdminSessionFormPage').then((m) => ({
    default: m.AdminSessionFormPage,
  }))
);
const AdminSessionDetailPage = lazy(() =>
  import('./pages/admin/AdminSessionDetailPage').then((m) => ({
    default: m.AdminSessionDetailPage,
  }))
);
const AdminQAEditorPage = lazy(() =>
  import('./pages/admin/AdminQAEditorPage').then((m) => ({
    default: m.AdminQAEditorPage,
  }))
);
const AdminQABulkPage = lazy(() =>
  import('./pages/admin/AdminQABulkPage').then((m) => ({
    default: m.AdminQABulkPage,
  }))
);
const AdminDraftsPage = lazy(() =>
  import('./pages/admin/AdminDraftsPage').then((m) => ({
    default: m.AdminDraftsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-cream px-4 py-16 text-brown">
      <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
        <Loader2
          className="h-4 w-4 animate-spin text-maroon"
          aria-hidden="true"
        />
        <span>Loading...</span>
      </div>
    </div>
  );
}

function DocumentTitleSync() {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    let title = t.pages.home.title;
    if (pathname === '/about') title = t.pages.about.title;
    else if (pathname === '/submit') title = t.pages.submit.title;
    else if (pathname === '/submit/success') title = t.pages.submitSuccess.title;
    else if (pathname === '/samadhan') title = t.pages.samadhan.title;
    else if (pathname.startsWith('/samadhan/')) title = t.pages.samadhanDetail.title;
    else if (pathname === '/sabhi-samadhan') title = t.pages.sabhiSamadhan.title;
    else if (pathname.startsWith('/sabhi-samadhan/')) title = t.pages.sabhiSamadhanDetail.title;
    else if (pathname === '/admin/login') title = t.pages.adminLogin.title;
    else if (pathname === '/admin') title = t.pages.adminDashboard.title;
    else if (pathname === '/admin/submissions/print') title = t.pages.adminSubmissionsPrint.title;
    else if (pathname.startsWith('/admin/submissions/')) title = t.pages.adminSubmissionDetail.title;
    else if (pathname === '/admin/submissions') title = t.pages.adminSubmissions.title;
    else if (pathname === '/admin/sessions/new') title = t.pages.adminSessionNew.title;
    else if (pathname.startsWith('/admin/sessions/')) title = t.pages.adminSessionDetail.title;
    else if (pathname === '/admin/sessions') title = t.pages.adminSessions.title;
    else if (pathname === '/admin/qa/bulk') title = t.pages.adminQABulk.title;
    else if (pathname.startsWith('/admin/qa/')) title = t.pages.adminQANew.title;
    else if (pathname === '/admin/drafts') title = t.pages.adminDrafts.title;
    else if (pathname === '/admin/settings') title = t.pages.adminSettings.title;
    else if (pathname !== '/') title = `${t.common.notFoundTitle} — ${t.brand.name}`;

    document.title = title;
  }, [pathname, t]);

  return null;
}

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AdminDataProvider>
          <BrowserRouter>
            <ScrollToTop />
            <DocumentTitleSync />
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/submit" element={<SubmitJigyasaPage />} />
                  <Route
                    path="/submit/success"
                    element={<SubmitSuccessPage />}
                  />
                  <Route path="/samadhan" element={<FindSamadhanPage />} />
                  <Route
                    path="/samadhan/:id"
                    element={<SamadhanDetailPage />}
                  />
                  <Route
                    path="/sabhi-samadhan"
                    element={<SabhiSamadhanPage />}
                  />
                  <Route
                    path="/sabhi-samadhan/:id"
                    element={<SabhiSamadhanDetailPage />}
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                {/* Standalone Admin Login */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Protected Admin CMS Routes */}
                <Route element={<RequireAdminAuth />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route
                      path="submissions"
                      element={<AdminSubmissionsPage />}
                    />
                    <Route
                      path="submissions/print"
                      element={<AdminSubmissionsPrintPage />}
                    />
                    <Route
                      path="submissions/:id"
                      element={<AdminSubmissionDetailPage />}
                    />
                    <Route path="sessions" element={<AdminSessionsPage />} />
                    <Route
                      path="sessions/new"
                      element={<AdminSessionFormPage />}
                    />
                    <Route
                      path="sessions/:id/edit"
                      element={<AdminSessionFormPage />}
                    />
                    <Route
                      path="sessions/:id"
                      element={<AdminSessionDetailPage />}
                    />
                    <Route path="qa/new" element={<AdminQAEditorPage />} />
                    <Route path="qa/:id/edit" element={<AdminQAEditorPage />} />
                    <Route path="qa/bulk" element={<AdminQABulkPage />} />
                    <Route path="drafts" element={<AdminDraftsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AdminDataProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
