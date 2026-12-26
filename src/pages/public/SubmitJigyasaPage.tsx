import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Info, Loader2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ApiError } from '../../services/api';

const MAX_QUESTION_CHARS = 1000;

interface FormValues {
  fullName: string;
  address: string;
  question: string;
  phone: string;
  email: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

export function SubmitJigyasaPage() {
  const { language, t } = useLanguage();
  const { submitPublicJigyasa } = useAdminData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    address: '',
    question: initialQuery,
    phone: '',
    email: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = data.fullName.trim();
    const trimmedAddress = data.address.trim();
    const trimmedQuestion = data.question.trim();
    const trimmedPhone = data.phone.trim();
    const trimmedEmail = data.email.trim();

    if (!trimmedName) {
      nextErrors.fullName = t.submit.errors.fullNameRequired;
    } else if (trimmedName.length < 2) {
      nextErrors.fullName = t.submit.errors.fullNameShort;
    } else if (trimmedName.length > 150) {
      nextErrors.fullName =
        language === 'hi'
          ? 'नाम अधिकतम 150 अक्षरों का हो सकता है।'
          : 'Full name cannot exceed 150 characters.';
    }

    if (!trimmedAddress || trimmedAddress.length < 2) {
      nextErrors.address = t.submit.errors.addressRequired;
    } else if (trimmedAddress.length > 250) {
      nextErrors.address =
        language === 'hi'
          ? 'पता अधिकतम 250 अक्षरों का हो सकता है।'
          : 'Address cannot exceed 250 characters.';
    }

    if (!trimmedQuestion) {
      nextErrors.question = t.submit.errors.questionRequired;
    } else if (trimmedQuestion.length < 15) {
      nextErrors.question = t.submit.errors.questionShort;
    } else if (trimmedQuestion.length > MAX_QUESTION_CHARS) {
      nextErrors.question = t.submit.errors.questionMax;
    }

    if (trimmedPhone) {
      const digitsOnly = trimmedPhone.replace(/\D/g, '');
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        nextErrors.phone = t.submit.errors.phoneInvalid;
      }
    }

    if (trimmedEmail) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(trimmedEmail)) {
        nextErrors.email = t.submit.errors.emailInvalid;
      }
    }

    return nextErrors;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setServerError('');
      return;
    }

    setErrors({});
    setServerError('');
    setIsSubmitting(true);

    try {
      const result = await submitPublicJigyasa({
        name: values.fullName.trim(),
        address: values.address.trim(),
        question: values.question.trim(),
        phone: values.phone.trim() || undefined,
        email: values.email.trim() || undefined,
      });

      navigate(
        `/submit/success?ref=${encodeURIComponent(result.referenceCode)}`,
        {
          state: {
            referenceId: result.referenceCode,
            fullName: values.fullName.trim(),
          },
        }
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError(
          language === 'hi'
            ? 'जिज्ञासा प्रेषित करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
            : 'Unable to submit your Jigyasa right now. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const charCount = values.question.length;
  const isOverLimit = charCount > MAX_QUESTION_CHARS;

  const inputBaseClass = (hasError?: boolean) =>
    `mt-1.5 block w-full rounded border bg-surface px-3.5 py-2.5 text-sm leading-normal text-brown placeholder:text-brown/45 transition-colors focus:outline-none ${
      hasError
        ? 'border-maroon focus:border-maroon'
        : 'border-saffron/40 focus:border-maroon'
    }`;

  return (
    <section className="bg-cream py-10 sm:py-14">
      <div className="mx-auto max-w-[720px] px-4 sm:px-6">
        {/* Centered White Form Card */}
        <div className="rounded-lg border border-saffron/30 bg-surface p-6 sm:p-9">
          {/* Page Heading */}
          <div className="border-b border-brown/10 pb-5">
            <h1
              className={`text-2xl font-bold text-maroon sm:text-3xl ${
                language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
              }`}
            >
              {t.submit.title}
            </h1>
            <p className="mt-2 text-sm text-brown/80">{t.submit.subtitle}</p>
          </div>

          {/* Top Notice: No account or login required */}
          <div className="mt-5 flex items-center gap-2.5 rounded border border-saffron/35 bg-cream px-4 py-3 text-sm font-medium text-brown">
            <Info
              className="h-4 w-4 shrink-0 text-saffron"
              aria-hidden="true"
            />
            <span>{t.submit.noLoginNotice}</span>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded border border-maroon/40 bg-cream px-4 py-3 text-xs font-semibold text-maroon"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Full Name & Address/City */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="jigyasa-fullname"
                  className="block text-sm font-semibold text-brown"
                >
                  {t.submit.fields.fullName}{' '}
                  <span className="text-maroon" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="jigyasa-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  maxLength={150}
                  required
                  value={values.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  placeholder={t.submit.fields.fullNamePlaceholder}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'jigyasa-fullname-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={inputBaseClass(Boolean(errors.fullName))}
                />
                {errors.fullName && (
                  <p
                    id="jigyasa-fullname-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="jigyasa-address"
                  className="block text-sm font-semibold text-brown"
                >
                  {t.submit.fields.address}{' '}
                  <span className="text-maroon" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="jigyasa-address"
                  name="address"
                  type="text"
                  autoComplete="address-level2"
                  maxLength={250}
                  required
                  value={values.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder={t.submit.fields.addressPlaceholder}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={
                    errors.address ? 'jigyasa-address-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={inputBaseClass(Boolean(errors.address))}
                />
                {errors.address && (
                  <p
                    id="jigyasa-address-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.address}
                  </p>
                )}
              </div>
            </div>

            {/* Question Description Textarea with live character counter */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="jigyasa-question"
                  className="block text-sm font-semibold text-brown"
                >
                  {t.submit.fields.question}{' '}
                  <span className="text-maroon" aria-hidden="true">
                    *
                  </span>
                </label>
                <span
                  aria-live="polite"
                  className={`font-['Inter'] text-xs ${
                    isOverLimit ? 'font-semibold text-maroon' : 'text-brown/65'
                  }`}
                >
                  {charCount} / {MAX_QUESTION_CHARS}
                </span>
              </div>
              <textarea
                id="jigyasa-question"
                name="question"
                rows={5}
                required
                value={values.question}
                onChange={(e) => handleChange('question', e.target.value)}
                placeholder={t.submit.fields.questionPlaceholder}
                aria-invalid={Boolean(errors.question)}
                aria-describedby={
                  errors.question ? 'jigyasa-question-error' : undefined
                }
                disabled={isSubmitting}
                className={inputBaseClass(Boolean(errors.question))}
              />
              {errors.question && (
                <p
                  id="jigyasa-question-error"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-maroon"
                >
                  {errors.question}
                </p>
              )}
            </div>

            {/* Optional Fields: Phone / WhatsApp & Email */}
            <div className="grid grid-cols-1 gap-5 border-t border-brown/10 pt-5 sm:grid-cols-2">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="jigyasa-phone"
                    className="block text-sm font-semibold text-brown"
                  >
                    {t.submit.fields.phone}
                  </label>
                  <span className="text-xs text-brown/60">
                    {t.submit.optionalTag}
                  </span>
                </div>
                <input
                  id="jigyasa-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder={t.submit.fields.phonePlaceholder}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? 'jigyasa-phone-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={inputBaseClass(Boolean(errors.phone))}
                />
                {errors.phone && (
                  <p
                    id="jigyasa-phone-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="jigyasa-email"
                    className="block text-sm font-semibold text-brown"
                  >
                    {t.submit.fields.email}
                  </label>
                  <span className="text-xs text-brown/60">
                    {t.submit.optionalTag}
                  </span>
                </div>
                <input
                  id="jigyasa-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder={t.submit.fields.emailPlaceholder}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'jigyasa-email-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={inputBaseClass(Boolean(errors.email))}
                />
                {errors.email && (
                  <p
                    id="jigyasa-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Single Deep Maroon Submit Button with Spinner State */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:cursor-not-allowed disabled:opacity-80 sm:w-auto sm:min-w-[220px]"
              >
                {isSubmitting && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isSubmitting
                    ? t.submit.submittingButton
                    : t.submit.submitButton}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
