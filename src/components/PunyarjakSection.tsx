import { useState } from 'react';
import { User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAdminData } from '../context/AdminDataContext';

/**
 * Punyarjak (Website Patrons) Section — placed directly above the Footer.
 * Balanced 5-column x 2-row grid (10 slots) on desktop, 2-column grid on mobile.
 * Clean circular portrait placeholder (92px) with a thin 1.5px muted Saffron ring,
 * bold Name, and muted City below. Graceful fallback if an external photo fails to load.
 */
export function PunyarjakSection() {
  const { t, pickText } = useLanguage();
  const { punyarjaks } = useAdminData();
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});

  if (punyarjaks.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="punyarjak-heading"
      className="border-t border-saffron/25 bg-cream py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="punyarjak-heading"
            className="text-2xl font-bold text-maroon sm:text-3xl"
          >
            {t.home.punyarjakHeading}
          </h2>
          <p className="mt-2 text-sm text-brown/75 sm:text-base">
            {t.home.punyarjakSubtitle}
          </p>
        </div>

        {/* 5-column x 2-row grid on desktop, 2-column on mobile */}
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {punyarjaks.slice(0, 10).map((patron) => {
            const displayName = patron.nameLocalized
              ? pickText(patron.nameLocalized)
              : patron.name;
            const displayCity = patron.cityLocalized
              ? pickText(patron.cityLocalized)
              : patron.city;
            const canShowPhoto =
              Boolean(patron.photoUrl) &&
              /^https?:\/\//i.test(patron.photoUrl) &&
              !failedPhotoIds[patron.id];

            return (
              <div
                key={patron.id}
                className="flex flex-col items-center text-center"
              >
                {/* 92px circular portrait placeholder with thin 1.5px muted Saffron ring */}
                <div className="flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-full border-[1.5px] border-saffron/70 bg-surface">
                  {canShowPhoto ? (
                    <img
                      src={patron.photoUrl}
                      alt={displayName}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setFailedPhotoIds((prev) => ({
                          ...prev,
                          [patron.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User
                      className="h-9 w-9 text-brown/35"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="mt-3 text-sm font-bold text-brown">
                  {displayName}
                </p>
                <p className="mt-0.5 text-xs text-brown/65">{displayCity}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
