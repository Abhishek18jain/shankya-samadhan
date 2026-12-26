import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, PenLine, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ArchedPortraitPlaceholder } from '../../components/ArchedPortraitPlaceholder';
import { AnswerCard } from '../../components/AnswerCard';
import { PunyarjakSection } from '../../components/PunyarjakSection';

export function HomePage() {
  const { language, t, pickText } = useLanguage();
  const { answers, categories } = useAdminData();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );
  const recentPublished = useMemo(
    () => answers.filter((a) => a.status === 'published').slice(0, 6),
    [answers]
  );

  const stepIcons = [PenLine, CheckCircle2, BookOpen];

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/samadhan?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/samadhan');
    }
  };

  return (
    <div className="bg-cream text-brown">
      {/* 1. Hero Section: Two-column desktop, stacked mobile */}
      <section className="border-b border-saffron/20 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Headline, Subtitle, CTAs */}
            <div className="lg:col-span-7">
              <p className="inline-block rounded-full border border-saffron/45 bg-surface px-3.5 py-1 text-xs font-semibold text-saffron">
                {t.home.eyebrow}
              </p>

              <h1
                className={`mt-5 text-3xl font-bold tracking-tight text-maroon sm:text-4xl lg:text-[2.75rem] ${
                  language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
                }`}
              >
                {t.home.heroTitle}
              </h1>

              <p className="mt-5 max-w-2xl text-base text-brown/85 sm:text-lg">
                {t.home.heroSubtitle}
              </p>

              {/* Two CTAs with clear hierarchy */}
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/submit"
                  className="inline-flex items-center justify-center rounded border border-maroon bg-maroon px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 sm:text-base"
                >
                  {t.home.primaryCta}
                </Link>
                <Link
                  to="/samadhan"
                  className="inline-flex items-center justify-center rounded border border-brown bg-transparent px-6 py-3 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-base"
                >
                  {t.home.secondaryCta}
                </Link>
              </div>
            </div>

            {/* Right Column: Arched Official Portrait */}
            <div className="lg:col-span-5">
              <ArchedPortraitPlaceholder priority />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search Section: Elevated white card + Suggested Topic pills */}
      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-saffron/30 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-bold text-maroon sm:text-xl">
              {t.home.searchHeading}
            </h2>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-4 flex flex-col gap-3 sm:flex-row"
              role="search"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brown/50"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  aria-label={t.home.searchHeading}
                  className="w-full rounded border border-saffron/40 bg-cream/60 py-3 pr-4 pl-10 text-sm text-brown placeholder:text-brown/50 focus:border-maroon focus:bg-surface focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{t.home.searchButton}</span>
              </button>
            </form>

            {/* Suggested Topic Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-brown/70">
                {t.home.suggestedTopicsLabel}
              </span>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/samadhan?category=${encodeURIComponent(cat.id)}`}
                  className="rounded-full border border-saffron/40 bg-cream px-3 py-1 text-xs font-medium text-brown transition-colors hover:border-maroon hover:text-maroon"
                >
                  {pickText(cat.name)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works: 3 clean white cards with muted Saffron step numbers */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-maroon sm:text-3xl">
              {t.home.howItWorksHeading}
            </h2>
            <p className="mt-2 text-sm text-brown/75 sm:text-base">
              {t.home.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.home.howItWorksSteps.map((step, index) => {
              const Icon = stepIcons[index] ?? BookOpen;
              return (
                <div
                  key={step.number}
                  className="rounded-lg border border-saffron/25 bg-surface p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-['Inter'] text-2xl font-bold text-saffron/85">
                      {step.number}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded border border-saffron/30 bg-cream text-maroon">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-brown">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-brown/80">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Recently Published Answers: 3-column grid desktop, 1-column mobile */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-maroon sm:text-3xl">
                {t.home.recentHeading}
              </h2>
              <p className="mt-2 text-sm text-brown/75 sm:text-base">
                {t.home.recentSubtitle}
              </p>
            </div>
            <Link
              to="/samadhan"
              className="shrink-0 text-sm font-semibold text-maroon transition-colors hover:underline"
            >
              {t.home.viewAllSamadhan}
            </Link>
          </div>

          {recentPublished.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentPublished.map((answer) => (
                <AnswerCard
                  key={answer.id}
                  answer={answer}
                  category={categoryMap.get(answer.categoryId)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-saffron/30 bg-surface p-8 text-center text-sm text-brown/75">
              {language === 'hi'
                ? 'अक्टूबर 2026 से आयोजित सत्रों के सत्यापित समाधान प्रकाशन के पश्चात यहाँ प्रदर्शित होंगे।'
                : 'Verified answers from October 2026 onward sessions will appear here once published.'}
            </div>
          )}
        </div>
      </section>

      {/* 5. Punyarjak (Website Patrons) Section — directly above Footer */}
      <PunyarjakSection />
    </div>
  );
}
