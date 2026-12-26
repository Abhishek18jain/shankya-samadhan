import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { BrandMark } from '../../components/BrandMark';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';

interface LoginLocationState {
  from?: string;
}

export function AdminLoginPage() {
  const { t, language } = useLanguage();
  const { isAuthenticated, isLoading, login, ensureSessionChecked } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    ensureSessionChecked();
  }, [ensureSessionChecked]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const state = (location.state as LoginLocationState | null) ?? null;
  const redirectTarget =
    state?.from &&
    state.from.startsWith('/admin') &&
    state.from !== '/admin/login'
      ? state.from
      : '/admin';

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = t.admin.login.errors.usernameRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email =
        language === 'hi'
          ? 'कृपया एक मान्य ईमेल पता दर्ज करें।'
          : 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = t.admin.login.errors.passwordRequired;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setServerError('');
      return;
    }

    setErrors({});
    setServerError('');
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError(
          language === 'hi'
            ? 'सर्वर से संपर्क नहीं हो सका। कृपया सुनिश्चित करें कि बैकएंड API चालू है।'
            : 'Unable to reach the authentication server. Please ensure the backend API is running.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-brown">
      {/* Minimal Top Bar with right-aligned Hindi/English pill toggle */}
      <header className="flex items-center justify-end px-4 py-4 sm:px-6">
        <LanguageSwitcher />
      </header>

      {/* Centered White Login Card */}
      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div className="w-full max-w-[420px]">
          <div className="rounded-lg border border-saffron/30 border-t-4 border-t-maroon bg-surface p-6 shadow-sm sm:p-8">
            <div className="flex justify-center">
              <BrandMark />
            </div>

            <div className="mt-6 text-center">
              <h1
                className={`text-2xl font-bold text-maroon ${
                  language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
                }`}
              >
                {t.admin.login.heading}
              </h1>
              <p className="mt-1.5 text-sm text-brown/75">
                {t.admin.login.subtitle}
              </p>
            </div>

            {/* Real Server Error Alert */}
            {serverError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded border border-maroon/40 bg-cream px-3.5 py-2.5 text-xs font-semibold text-maroon"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-brown"
                >
                  {t.admin.login.usernameLabel}
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  disabled={isSubmitting}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setServerError('');
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder={t.admin.login.usernamePlaceholder}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'admin-email-error' : undefined
                  }
                  className={`mt-1.5 block w-full rounded border bg-surface px-3.5 py-2.5 text-sm leading-normal text-brown placeholder:text-brown/45 focus:outline-none ${
                    errors.email
                      ? 'border-maroon focus:border-maroon'
                      : 'border-saffron/40 focus:border-maroon'
                  }`}
                />
                {errors.email && (
                  <p
                    id="admin-email-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password with Show/Hide Eye Toggle */}
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-brown"
                >
                  {t.admin.login.passwordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    disabled={isSubmitting}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setServerError('');
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder={t.admin.login.passwordPlaceholder}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'admin-password-error' : undefined
                    }
                    className={`block w-full rounded border bg-surface py-2.5 pr-11 pl-3.5 text-sm leading-normal text-brown placeholder:text-brown/45 focus:outline-none ${
                      errors.password
                        ? 'border-maroon focus:border-maroon'
                        : 'border-saffron/40 focus:border-maroon'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? t.admin.login.hidePassword
                        : t.admin.login.showPassword
                    }
                    className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-brown/65 transition-colors hover:text-maroon"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="admin-password-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-maroon"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Full-width Deep Maroon Sign In Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded border border-maroon bg-maroon px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isSubmitting && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{t.admin.login.signInButton}</span>
              </button>
            </form>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="text-xs font-medium text-brown/75 transition-colors hover:text-maroon hover:underline"
            >
              {t.admin.login.backToPublic}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
