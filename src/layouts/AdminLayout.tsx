import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  ExternalLink,
  FileEdit,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from '../components/BrandMark';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export function AdminLayout() {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const getPageTitle = (pathname: string): string => {
    if (pathname === '/admin') return t.admin.titles.dashboard;
    if (pathname === '/admin/submissions/print')
      return t.admin.titles.submissionsPrint;
    if (pathname.startsWith('/admin/submissions/'))
      return t.admin.titles.submissionDetail;
    if (pathname === '/admin/submissions') return t.admin.titles.submissions;
    if (pathname === '/admin/sessions/new') return t.admin.titles.sessionNew;
    if (pathname.endsWith('/edit') && pathname.startsWith('/admin/sessions/'))
      return t.admin.titles.sessionDetail;
    if (pathname.startsWith('/admin/sessions/'))
      return t.admin.titles.sessionDetail;
    if (pathname === '/admin/sessions') return t.admin.titles.sessions;
    if (pathname === '/admin/qa/new') return t.admin.titles.qaNew;
    if (pathname.endsWith('/edit') && pathname.startsWith('/admin/qa/'))
      return t.admin.titles.qaNew;
    if (pathname === '/admin/qa/bulk') return t.admin.titles.qaBulk;
    if (pathname === '/admin/drafts') return t.admin.titles.drafts;
    if (pathname === '/admin/settings') return t.admin.titles.settings;
    return t.admin.titles.dashboard;
  };

  const pageTitle = getPageTitle(location.pathname);
  const isQASection = location.pathname.startsWith('/admin/qa');

  const navLinkClass = (isActive: boolean) =>
    `flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-cream text-maroon font-semibold border-l-2 border-maroon'
        : 'text-brown/85 hover:bg-cream hover:text-maroon'
    }`;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Sidebar Header */}
      <div className="flex h-16 items-center justify-between border-b border-saffron/25 px-4">
        <Link
          to="/admin"
          onClick={() => setSidebarOpen(false)}
          className="min-w-0 focus-visible:outline-maroon"
        >
          <BrandMark compact />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label={t.nav.closeMenu}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-saffron/30 text-brown hover:text-maroon lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="border-b border-brown/10 bg-cream/60 px-4 py-2 text-xs font-medium text-brown/75">
        {t.admin.cmsSubtitle}
      </div>

      {/* Primary Sidebar Navigation */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        <NavLink
          to="/admin"
          end
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => navLinkClass(isActive)}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.dashboard}</span>
        </NavLink>

        <NavLink
          to="/admin/submissions"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => navLinkClass(isActive)}
        >
          <Inbox className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.submissions}</span>
        </NavLink>

        <NavLink
          to="/admin/sessions"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => navLinkClass(isActive)}
        >
          <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.sessions}</span>
        </NavLink>

        {/* Q&A Management with direct sub-routes */}
        <div>
          <NavLink
            to="/admin/qa/new"
            onClick={() => setSidebarOpen(false)}
            className={() => navLinkClass(isQASection)}
          >
            <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.admin.nav.qaManagement}</span>
          </NavLink>
          <div className="mt-1 ml-7 space-y-1 border-l border-saffron/25 pl-3">
            <NavLink
              to="/admin/qa/new"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `block rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-maroon font-semibold bg-cream'
                    : 'text-brown/75 hover:text-maroon'
                }`
              }
            >
              {t.admin.nav.qaNew}
            </NavLink>
            <NavLink
              to="/admin/qa/bulk"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `block rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-maroon font-semibold bg-cream'
                    : 'text-brown/75 hover:text-maroon'
                }`
              }
            >
              {t.admin.nav.qaBulk}
            </NavLink>
          </div>
        </div>

        <NavLink
          to="/admin/drafts"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => navLinkClass(isActive)}
        >
          <FileEdit className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.drafts}</span>
        </NavLink>

        <NavLink
          to="/admin/settings"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) => navLinkClass(isActive)}
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.settings}</span>
        </NavLink>
      </nav>

      {/* Sidebar Footer: Public Portal Link & Logout */}
      <div className="space-y-1 border-t border-saffron/25 p-3">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded px-3 py-2 text-xs font-medium text-brown/75 transition-colors hover:bg-cream hover:text-maroon"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.admin.returnToSite}</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-sm font-medium text-maroon transition-colors hover:bg-maroon hover:text-surface"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream text-brown print:min-h-0 print:bg-surface">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-saffron/30 bg-surface lg:block print:hidden">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Collapsible Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden print:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-brown/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-64 max-w-[85vw] border-r border-saffron/30 bg-surface">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64 print:min-h-0 print:pl-0">
        {/* Admin Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-saffron/30 bg-surface px-3 sm:gap-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t.nav.openMenu}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-saffron/35 bg-cream text-brown hover:border-maroon hover:text-maroon lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="truncate text-base font-bold text-maroon sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <span className="inline-flex items-center gap-1 rounded-full border border-maroon/25 bg-cream px-2.5 py-1 text-xs font-semibold text-maroon sm:gap-1.5 sm:px-3">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.admin.badge}</span>
            </span>
          </div>
        </header>

        {/* Admin Page Content */}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
