import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function NotFoundPage() {
  const { language, t } = useLanguage();

  return (
    <section className="bg-cream py-16 sm:py-24">
      <div className="mx-auto max-w-[640px] px-4 sm:px-6">
        <div className="rounded-lg border border-saffron/35 bg-surface p-8 text-center sm:p-12">
          <p className="font-['Inter'] text-xs font-bold uppercase tracking-widest text-saffron">
            404
          </p>
          <h1
            className={`mt-3 text-2xl font-bold text-maroon sm:text-3xl ${
              language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
            }`}
          >
            {t.common.notFoundTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-brown/80 sm:text-base">
            {t.common.notFoundDescription}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.backToHome}</span>
            </Link>
            <Link
              to="/samadhan"
              className="inline-flex items-center justify-center gap-2 rounded border border-brown/35 bg-surface px-6 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{t.nav.findSamadhan}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
