import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAdminData } from '../context/AdminDataContext';
import { BrandMark } from '../components/BrandMark';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

export function PublicLayout() {
  const { t, pickText } = useLanguage();
  const { siteSettings } = useAdminData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { label: t.nav.home, to: '/', end: true },
    { label: t.nav.submitJigyasa, to: '/submit', end: false },
    { label: t.nav.findSamadhan, to: '/samadhan', end: false },
    { label: t.nav.sabhiSamadhan, to: '/sabhi-samadhan', end: false },
    { label: t.nav.about, to: '/about', end: true },
  ];

  const handleContactClick = () => {
    setMobileMenuOpen(false);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-brown">
      {/* Header: 80px desktop (h-20), compact mobile (h-16) */}
      <header className="sticky top-0 z-30 h-16 border-b border-saffron/30 bg-surface lg:h-20">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          {/* Left: Bilingual Brand Mark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="min-w-0 shrink focus-visible:outline-maroon"
          >
            <BrandMark compact={false} />
          </Link>

          {/* Center: Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 lg:flex xl:gap-7"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-maroon font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-maroon'
                      : 'text-brown/85 hover:text-maroon'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleContactClick();
              }}
              className="whitespace-nowrap py-1 text-sm font-medium text-brown/85 transition-colors hover:text-maroon"
            >
              {t.nav.contact}
            </a>
          </nav>

          {/* Right: Language Switcher & Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-saffron/35 bg-cream text-brown transition-colors hover:border-maroon hover:text-maroon lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-brown/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col border-l border-saffron/30 bg-surface">
            <div className="flex h-16 items-center justify-between border-b border-saffron/25 px-4">
              <BrandMark compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.nav.closeMenu}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-saffron/30 text-brown hover:text-maroon"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav
              aria-label="Mobile navigation"
              className="flex flex-1 flex-col gap-1 p-4"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-cream text-maroon font-semibold border-l-2 border-maroon'
                        : 'text-brown hover:bg-cream hover:text-maroon'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleContactClick();
                }}
                className="rounded px-3.5 py-2.5 text-sm font-medium text-brown transition-colors hover:bg-cream hover:text-maroon"
              >
                {t.nav.contact}
              </a>
            </nav>
            <div className="border-t border-saffron/20 p-4">
              <LanguageSwitcher />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 3-Column Institutional Footer */}
      <footer
        id="contact"
        className="border-t border-saffron/30 bg-surface text-brown"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {/* Column 1: Brand Mission */}
            <div>
              <BrandMark compact />
              <p className="mt-4 text-sm text-brown/80">
                {pickText(siteSettings.footerNote)}
              </p>
            </div>

            {/* Column 2: Navigation */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-maroon">
                {t.footer.navigationHeading}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-brown/85 transition-colors hover:text-maroon"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Contact Placeholder */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-maroon">
                {t.footer.contactHeading}
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-brown/85">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                    aria-hidden="true"
                  />
                  <span>{siteSettings.contactAddress}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                    aria-hidden="true"
                  />
                  <span className="font-['Inter']">
                    {siteSettings.contactEmail}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                    aria-hidden="true"
                  />
                  <span>{siteSettings.contactPhone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                    aria-hidden="true"
                  />
                  <span>{siteSettings.contactHours}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar with subtle Admin Login */}
        <div className="border-t border-brown/10 bg-cream/60">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-brown/70 sm:flex-row sm:px-6 lg:px-8">
            <p>{t.footer.copyrightPlaceholder}</p>
            <Link
              to="/admin/login"
              className="text-brown/60 transition-colors hover:text-maroon"
            >
              {t.footer.adminLogin}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
