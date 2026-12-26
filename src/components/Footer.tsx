import { Link } from 'react-router-dom';
import { Clock, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAdminData } from '../context/AdminDataContext';
import { BrandMark } from './BrandMark';

const INSTAGRAM_URL = 'https://www.instagram.com/jainsahab_amlya/';

const PLACEHOLDER_PATTERN =
  /placeholder|प्लेसहोल्डर|example\.org|00000\s*00000|^\[/i;

function getVerifiedContactValue(raw?: string | null): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed || PLACEHOLDER_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function Footer() {
  const { language, t } = useLanguage();
  const { siteSettings } = useAdminData();

  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: t.footer.links.home, to: '/' },
    { label: t.footer.links.submitJigyasa, to: '/submit' },
    { label: t.footer.links.searchSamadhan, to: '/samadhan' },
    { label: t.footer.links.allSamadhan, to: '/sabhi-samadhan' },
    { label: t.footer.links.aboutUs, to: '/about' },
  ];

  const verifiedAddress = getVerifiedContactValue(siteSettings.contactAddress);
  const verifiedEmail = getVerifiedContactValue(siteSettings.contactEmail);
  const verifiedPhone = getVerifiedContactValue(siteSettings.contactPhone);
  const verifiedHours = getVerifiedContactValue(siteSettings.contactHours);

  const hasVerifiedContact = Boolean(
    verifiedAddress || verifiedEmail || verifiedPhone || verifiedHours
  );

  return (
    <footer
      id="contact"
      className="border-t border-saffron/35 bg-surface text-brown"
    >
      {/* Main 4-Column Institutional Footer */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Brand / About */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link
              to="/"
              className="inline-flex max-w-full rounded focus-visible:outline-maroon"
            >
              <BrandMark compact />
            </Link>

            <p
              className={`mt-4 max-w-md text-sm text-brown/85 ${
                language === 'hi' ? 'leading-[1.75]' : 'leading-relaxed'
              }`}
            >
              {t.footer.description}
            </p>

            <p className="mt-4 inline-block border-l-2 border-saffron/70 pl-3 text-xs font-medium text-maroon/90">
              {t.footer.tagline}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-maroon">
              {t.footer.navigationHeading}
            </h2>
            <nav aria-label={t.footer.navigationHeading} className="mt-4">
              <ul className="space-y-1.5 text-sm">
                {quickLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex py-1 text-brown/85 transition-colors hover:text-maroon hover:underline underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 3: Contact Information (Verified Only — No Placeholders) */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-maroon">
              {t.footer.contactHeading}
            </h2>

            {hasVerifiedContact ? (
              <ul className="mt-4 space-y-3 text-sm text-brown/85">
                {verifiedAddress && (
                  <li className="flex items-start gap-2.5">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                      aria-hidden="true"
                    />
                    <span>{verifiedAddress}</span>
                  </li>
                )}
                {verifiedEmail && (
                  <li className="flex items-start gap-2.5">
                    <Mail
                      className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${verifiedEmail}`}
                      className="break-all font-['Inter'] transition-colors hover:text-maroon hover:underline"
                    >
                      {verifiedEmail}
                    </a>
                  </li>
                )}
                {verifiedPhone && (
                  <li className="flex items-start gap-2.5">
                    <Phone
                      className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                      aria-hidden="true"
                    />
                    <span>{verifiedPhone}</span>
                  </li>
                )}
                {verifiedHours && (
                  <li className="flex items-start gap-2.5">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-saffron"
                      aria-hidden="true"
                    />
                    <span>{verifiedHours}</span>
                  </li>
                )}
              </ul>
            ) : (
              <p
                className={`mt-4 text-sm text-brown/75 ${
                  language === 'hi' ? 'leading-[1.75]' : 'leading-relaxed'
                }`}
              >
                {t.footer.contactUnavailable}
              </p>
            )}
          </div>

          {/* Column 4: Connect / Social Media */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-maroon">
              {t.footer.connectHeading}
            </h2>
            <div className="mt-4">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.instagramAriaLabel}
                className="inline-flex items-center gap-2.5 rounded-md border border-saffron/40 bg-cream/70 px-3.5 py-2 text-sm font-medium text-brown transition-colors hover:border-maroon hover:bg-cream hover:text-maroon"
              >
                <Instagram
                  className="h-4 w-4 shrink-0 text-maroon"
                  aria-hidden="true"
                />
                <span>{t.footer.instagramLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Credit Bar */}
      <div className="border-t border-brown/10 bg-cream/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center text-xs text-brown/75 sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p>
            {language === 'hi'
              ? `© ${currentYear} ${t.footer.copyrightName}। ${t.footer.allRightsReserved}`
              : `© ${currentYear} ${t.footer.copyrightName}. ${t.footer.allRightsReserved}`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 sm:justify-end">
            <p className="font-['Inter'] text-xs text-brown/75">
              Made with{' '}
              <span role="img" aria-label="love">
                ❤️
              </span>{' '}
              by{' '}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-maroon/90 underline-offset-4 transition-colors hover:text-maroon hover:underline"
              >
                Abhishek Jain
              </a>
            </p>
            <span aria-hidden="true" className="text-brown/30">
              ·
            </span>
            <Link
              to="/admin/login"
              className="text-brown/60 transition-colors hover:text-maroon"
            >
              {t.footer.adminLogin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
