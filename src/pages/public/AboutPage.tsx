import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, FileText, Video } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ArchedPortraitPlaceholder } from '../../components/ArchedPortraitPlaceholder';

export function AboutPage() {
  const { language, t } = useLanguage();
  const verificationIcons = [Video, FileText, CheckCircle2];

  return (
    <div className="bg-cream text-brown">
      {/* 1. Editorial Two-Column Intro */}
      <section className="border-b border-saffron/20 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Mission Copy */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-saffron">
                {t.about.eyebrow}
              </p>
              <h1
                className={`mt-3 text-3xl font-bold text-maroon sm:text-4xl ${
                  language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
                }`}
              >
                {t.about.title}
              </h1>

              <p className="mt-6 text-base text-brown/90 sm:text-lg">
                {t.about.introParagraph1}
              </p>
              <p className="mt-4 text-sm text-brown/80 sm:text-base">
                {t.about.introParagraph2}
              </p>

              {/* Institutional Timeline Marker */}
              <div className="mt-7 inline-flex items-center gap-3 rounded-lg border border-saffron/35 bg-surface px-4 py-3">
                <Calendar
                  className="h-5 w-5 shrink-0 text-saffron"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-brown/65">
                    {t.about.archiveSinceLabel}
                  </p>
                  <p className="text-sm font-bold text-maroon">
                    {t.about.archiveSinceValue}
                  </p>
                </div>
              </div>
            </div>

            {/* Arched Portrait Placeholder */}
            <div className="lg:col-span-5">
              <ArchedPortraitPlaceholder />
            </div>
          </div>
        </div>
      </section>

      {/* 2. "How Answers Are Verified" 3-Step Institutional Process Block */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-maroon sm:text-3xl">
              {t.about.verificationHeading}
            </h2>
            <p className="mt-2 text-sm text-brown/75 sm:text-base">
              {t.about.verificationSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.about.verificationSteps.map((step, index) => {
              const Icon = verificationIcons[index] ?? CheckCircle2;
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

      {/* 3. Clean Bottom CTA Banner */}
      <section className="pb-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-saffron/35 bg-surface p-8 text-center sm:p-10">
            <h2 className="text-2xl font-bold text-maroon sm:text-3xl">
              {t.about.ctaHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-brown/80 sm:text-base">
              {t.about.ctaDescription}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to="/submit"
                className="inline-flex w-full items-center justify-center rounded border border-maroon bg-maroon px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 sm:w-auto"
              >
                {t.home.primaryCta}
              </Link>
              <Link
                to="/samadhan"
                className="inline-flex w-full items-center justify-center rounded border border-brown bg-surface px-6 py-3 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:w-auto"
              >
                {t.home.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
