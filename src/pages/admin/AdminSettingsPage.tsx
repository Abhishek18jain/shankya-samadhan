import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Globe,
  Pencil,
  Plus,
  Save,
  Shield,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ApiError } from '../../services/api';
import type { Punyarjak } from '../../types';

type SettingsTab = 'categories' | 'profile' | 'footer' | 'patrons';

export function AdminSettingsPage() {
  const { language, pickText } = useLanguage();
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    punyarjaks,
    addPatron,
    updatePatron,
    removePatron,
    siteSettings,
    updateSiteSettings,
    adminProfile,
    updateAdminProfile,
    updateAdminPassword,
  } = useAdminData();

  const [activeTab, setActiveTab] = useState<SettingsTab>('categories');
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failedPatronImgIds, setFailedPatronImgIds] = useState<
    Record<string, boolean>
  >({});

  // --- Tab 1: Categories state ---
  const [catDrafts, setCatDrafts] = useState<
    Record<string, { en: string; hi: string }>
  >({});
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatHi, setNewCatHi] = useState('');

  // --- Tab 2: Profile & Password state ---
  const [displayName, setDisplayName] = useState(adminProfile.displayName);
  const [profileEmail, setProfileEmail] = useState(adminProfile.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // --- Tab 3: Footer & Contact state ---
  const [contactEmail, setContactEmail] = useState(siteSettings.contactEmail);
  const [contactAddress, setContactAddress] = useState(
    siteSettings.contactAddress
  );
  const [contactPhone, setContactPhone] = useState(siteSettings.contactPhone);
  const [contactHours, setContactHours] = useState(siteSettings.contactHours);
  const [footerNoteEn, setFooterNoteEn] = useState(siteSettings.footerNote.en);
  const [footerNoteHi, setFooterNoteHi] = useState(siteSettings.footerNote.hi);

  // --- Tab 4: Punyarjak (Patrons) state ---
  const [patronFormOpen, setPatronFormOpen] = useState(false);
  const [editingPatronId, setEditingPatronId] = useState<string | null>(null);
  const [patronNameEn, setPatronNameEn] = useState('');
  const [patronNameHi, setPatronNameHi] = useState('');
  const [patronCityEn, setPatronCityEn] = useState('');
  const [patronCityHi, setPatronCityHi] = useState('');
  const [patronPhotoUrl, setPatronPhotoUrl] = useState('');
  const [patronError, setPatronError] = useState('');

  // Keep form fields synced when live settings/profile arrive from API
  useEffect(() => {
    setDisplayName(adminProfile.displayName);
    setProfileEmail(adminProfile.email);
  }, [adminProfile.displayName, adminProfile.email]);

  useEffect(() => {
    setContactEmail(siteSettings.contactEmail);
    setContactAddress(siteSettings.contactAddress);
    setContactPhone(siteSettings.contactPhone);
    setContactHours(siteSettings.contactHours);
    setFooterNoteEn(siteSettings.footerNote.en);
    setFooterNoteHi(siteSettings.footerNote.hi);
  }, [siteSettings]);

  const flashNotice = (msg: string) => {
    setErrorNotice('');
    setStatusNotice(msg);
  };

  const flashError = (err: unknown, fallback: string) => {
    setStatusNotice('');
    setErrorNotice(err instanceof ApiError ? err.message : fallback);
  };

  // Category handlers
  const getCatValues = (id: string, fallbackEn: string, fallbackHi: string) =>
    catDrafts[id] ?? { en: fallbackEn, hi: fallbackHi };

  const handleSaveCategory = async (id: string, en: string, hi: string) => {
    if (isSubmitting || !en.trim() || !hi.trim()) return;
    setIsSubmitting(true);
    try {
      await updateCategory(id, { en: en.trim(), hi: hi.trim() });
      flashNotice(
        language === 'hi'
          ? 'श्रेणी सफलतापूर्वक अद्यतन की गई।'
          : 'Category saved successfully.'
      );
    } catch (err) {
      flashError(err, 'Failed to update category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !newCatEn.trim() || !newCatHi.trim()) return;
    setIsSubmitting(true);
    try {
      await addCategory({ en: newCatEn.trim(), hi: newCatHi.trim() });
      setNewCatEn('');
      setNewCatHi('');
      flashNotice(
        language === 'hi'
          ? 'नई श्रेणी जोड़ी गई।'
          : 'New bilingual category added.'
      );
    } catch (err) {
      flashError(err, 'Failed to add category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Profile & Password handlers
  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !displayName.trim() || !profileEmail.trim()) return;
    setIsSubmitting(true);
    try {
      await updateAdminProfile({
        displayName: displayName.trim(),
        email: profileEmail.trim(),
      });
      flashNotice(
        language === 'hi'
          ? 'प्रशासक प्रोफ़ाइल अद्यतन की गई।'
          : 'Admin profile updated.'
      );
    } catch (err) {
      flashError(err, 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!currentPassword.trim()) {
      setPasswordError(
        language === 'hi'
          ? 'कृपया वर्तमान पासवर्ड दर्ज करें।'
          : 'Please enter your current password.'
      );
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError(
        language === 'hi'
          ? 'नया पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।'
          : 'New password must be at least 8 characters.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(
        language === 'hi'
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
          : 'New password and confirmation do not match.'
      );
      return;
    }

    setPasswordError('');
    setIsSubmitting(true);
    try {
      await updateAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      flashNotice(
        language === 'hi'
          ? 'पासवर्ड सफलतापूर्वक परिवर्तित किया गया।'
          : 'Password updated successfully.'
      );
    } catch (err) {
      setPasswordError(
        err instanceof ApiError ? err.message : 'Failed to update password.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Footer & Contact handler
  const handleSaveFooter = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await updateSiteSettings({
        contactEmail: contactEmail.trim(),
        contactAddress: contactAddress.trim(),
        contactPhone: contactPhone.trim(),
        contactHours: contactHours.trim(),
        footerNote: {
          en: footerNoteEn.trim(),
          hi: footerNoteHi.trim(),
        },
      });
      flashNotice(
        language === 'hi'
          ? 'संस्थागत फ़ुटर एवं संपर्क विवरण सार्वजनिक वेबसाइट पर अद्यतन हो गए हैं।'
          : 'Institutional footer & contact details updated live on the public website.'
      );
    } catch (err) {
      flashError(err, 'Failed to save footer settings.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Patron handlers
  const openAddPatron = () => {
    setEditingPatronId(null);
    setPatronNameEn('');
    setPatronNameHi('');
    setPatronCityEn('');
    setPatronCityHi('');
    setPatronPhotoUrl('');
    setPatronError('');
    setPatronFormOpen(true);
  };

  const openEditPatron = (patron: Punyarjak) => {
    setEditingPatronId(patron.id);
    setPatronNameEn(patron.nameLocalized?.en ?? patron.name);
    setPatronNameHi(patron.nameLocalized?.hi ?? patron.name);
    setPatronCityEn(patron.cityLocalized?.en ?? patron.city);
    setPatronCityHi(patron.cityLocalized?.hi ?? patron.city);
    setPatronPhotoUrl(patron.photoUrl);
    setPatronError('');
    setPatronFormOpen(true);
  };

  const handleSavePatron = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!patronNameEn.trim() || !patronCityEn.trim()) {
      setPatronError(
        language === 'hi'
          ? 'कृपया पुण्यार्जक का नाम और नगर दर्ज करें।'
          : 'Please enter the patron name and city.'
      );
      return;
    }

    const trimmedPhoto = patronPhotoUrl.trim();
    if (trimmedPhoto && !/^https?:\/\//i.test(trimmedPhoto)) {
      setPatronError(
        language === 'hi'
          ? 'छायाचित्र URL http:// या https:// से प्रारंभ होना चाहिए।'
          : 'Photo URL must start with http:// or https://.'
      );
      return;
    }

    const payload = {
      name: patronNameEn.trim(),
      city: patronCityEn.trim(),
      photoUrl: trimmedPhoto,
      nameLocalized: {
        en: patronNameEn.trim(),
        hi: patronNameHi.trim() || patronNameEn.trim(),
      },
      cityLocalized: {
        en: patronCityEn.trim(),
        hi: patronCityHi.trim() || patronCityEn.trim(),
      },
    };

    setIsSubmitting(true);
    try {
      if (editingPatronId) {
        await updatePatron(editingPatronId, payload);
        setFailedPatronImgIds((prev) => {
          const copy = { ...prev };
          delete copy[editingPatronId];
          return copy;
        });
        flashNotice(
          language === 'hi'
            ? 'पुण्यार्जक विवरण अद्यतन किया गया और मुख्य पृष्ठ पर दिख रहा है।'
            : 'Patron updated and reflected immediately on the Homepage.'
        );
      } else {
        await addPatron(payload);
        flashNotice(
          language === 'hi'
            ? 'नया पुण्यार्जक जोड़ा गया और मुख्य पृष्ठ पर दिख रहा है।'
            : 'New patron added and reflected immediately on the Homepage.'
        );
      }
      setPatronFormOpen(false);
      setEditingPatronId(null);
    } catch (err) {
      setPatronError(
        err instanceof ApiError ? err.message : 'Failed to save patron.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs: Array<{
    id: SettingsTab;
    label: string;
    icon: typeof FolderKanban;
  }> = [
    {
      id: 'categories',
      label: language === 'hi' ? 'श्रेणियाँ' : 'Categories',
      icon: FolderKanban,
    },
    {
      id: 'profile',
      label:
        language === 'hi' ? 'प्रोफ़ाइल व पासवर्ड' : 'Admin Profile & Password',
      icon: Shield,
    },
    {
      id: 'footer',
      label:
        language === 'hi'
          ? 'फ़ुटर एवं संपर्क'
          : 'Institutional Footer & Contact',
      icon: Globe,
    },
    {
      id: 'patrons',
      label:
        language === 'hi' ? 'पुण्यार्जक (सहयोगी)' : 'Punyarjak (Patrons)',
      icon: Users,
    },
  ];

  const inputClass =
    'mt-1 block w-full rounded border border-saffron/40 bg-surface px-3 py-2 text-sm leading-normal text-brown placeholder:text-brown/45 focus:border-maroon focus:outline-none';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* 4-Tab Bar */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap gap-2 rounded-lg border border-saffron/30 bg-surface p-2"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setStatusNotice('');
              }}
              className={`inline-flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'bg-maroon text-surface'
                  : 'text-brown hover:bg-cream hover:text-maroon'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Confirmation & Error Notices */}
      {statusNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-verified/35 bg-surface px-4 py-3 text-sm font-semibold text-verified"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-maroon/40 bg-surface px-4 py-3 text-sm font-semibold text-maroon"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* TAB 1: Categories */}
      {activeTab === 'categories' && (
        <section className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
          <h2 className="text-lg font-bold text-maroon">
            {language === 'hi'
              ? 'द्विभाषी श्रेणियाँ प्रबंधन'
              : 'Bilingual Categories'}
          </h2>
          <p className="mt-1 text-xs text-brown/75">
            {language === 'hi'
              ? 'श्रेणी नामों में किया गया परिवर्तन सार्वजनिक खोज व प्रपत्र में तुरंत लागू होता है।'
              : 'Edits made here immediately update public filters and submission category options.'}
          </p>

          <div className="mt-5 space-y-3">
            {categories.map((cat) => {
              const vals = getCatValues(cat.id, cat.name.en, cat.name.hi);
              return (
                <div
                  key={cat.id}
                  className="grid grid-cols-1 gap-3 rounded border border-brown/15 bg-cream/55 p-3.5 md:grid-cols-12 md:items-end"
                >
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-brown/70">
                      English Name
                    </label>
                    <input
                      type="text"
                      value={vals.en}
                      onChange={(e) =>
                        setCatDrafts((prev) => ({
                          ...prev,
                          [cat.id]: { ...vals, en: e.target.value },
                        }))
                      }
                      className={`${inputClass} font-['Inter']`}
                    />
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-brown/70">
                      हिंदी नाम
                    </label>
                    <input
                      type="text"
                      value={vals.hi}
                      onChange={(e) =>
                        setCatDrafts((prev) => ({
                          ...prev,
                          [cat.id]: { ...vals, hi: e.target.value },
                        }))
                      }
                      className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                    />
                  </div>
                  <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSaveCategory(cat.id, vals.en, vals.hi)
                      }
                      className="inline-flex items-center gap-1 rounded border border-maroon bg-maroon px-3 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'सहेजें' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteCategory(cat.id)
                          .then(() =>
                            flashNotice(
                              language === 'hi'
                                ? 'श्रेणी हटाई गई।'
                                : 'Category removed.'
                            )
                          )
                          .catch((err) =>
                            flashError(err, 'Failed to remove category.')
                          );
                      }}
                      disabled={categories.length <= 1}
                      aria-label={`Delete ${cat.name.en}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded border border-brown/20 bg-surface text-brown/65 hover:border-maroon hover:text-maroon disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Category Row */}
          <form
            onSubmit={handleAddCategory}
            className="mt-6 border-t border-brown/10 pt-5"
          >
            <h3 className="text-sm font-bold text-brown">
              {language === 'hi' ? 'नई श्रेणी जोड़ें' : 'Add New Category'}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-5">
                <label
                  htmlFor="new-cat-en"
                  className="block text-xs font-semibold text-brown/75"
                >
                  English Name
                </label>
                <input
                  id="new-cat-en"
                  type="text"
                  value={newCatEn}
                  onChange={(e) => setNewCatEn(e.target.value)}
                  placeholder="e.g., Youth & Education"
                  className={`${inputClass} font-['Inter']`}
                />
              </div>
              <div className="md:col-span-5">
                <label
                  htmlFor="new-cat-hi"
                  className="block text-xs font-semibold text-brown/75"
                >
                  हिंदी नाम
                </label>
                <input
                  id="new-cat-hi"
                  type="text"
                  value={newCatHi}
                  onChange={(e) => setNewCatHi(e.target.value)}
                  placeholder="उदा. युवा एवं शिक्षा"
                  className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{language === 'hi' ? 'जोड़ें' : 'Add'}</span>
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* TAB 2: Admin Profile & Password */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7"
          >
            <h2 className="text-lg font-bold text-maroon">
              {language === 'hi' ? 'प्रशासक प्रोफ़ाइल' : 'Admin Profile'}
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="admin-display-name"
                  className="block text-xs font-semibold text-brown"
                >
                  {language === 'hi' ? 'प्रदर्शित नाम' : 'Display Name'}
                </label>
                <input
                  id="admin-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-brown"
                >
                  {language === 'hi' ? 'ईमेल पता' : 'Email Address'}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className={`${inputClass} font-['Inter']`}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface hover:bg-maroon/90"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'hi' ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}
                </span>
              </button>
            </div>
          </form>

          <form
            onSubmit={handlePasswordChange}
            className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7"
          >
            <h2 className="text-lg font-bold text-maroon">
              {language === 'hi' ? 'पासवर्ड बदलें' : 'Change Password'}
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="pwd-current"
                  className="block text-xs font-semibold text-brown"
                >
                  {language === 'hi' ? 'वर्तमान पासवर्ड' : 'Current Password'}
                </label>
                <input
                  id="pwd-current"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setPasswordError('');
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="pwd-new"
                  className="block text-xs font-semibold text-brown"
                >
                  {language === 'hi' ? 'नया पासवर्ड' : 'New Password'}
                </label>
                <input
                  id="pwd-new"
                  type="password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setPasswordError('');
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="pwd-confirm"
                  className="block text-xs font-semibold text-brown"
                >
                  {language === 'hi'
                    ? 'नए पासवर्ड की पुष्टि'
                    : 'Confirm New Password'}
                </label>
                <input
                  id="pwd-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setPasswordError('');
                  }}
                  className={inputClass}
                />
              </div>

              {passwordError && (
                <p role="alert" className="text-xs font-semibold text-maroon">
                  {passwordError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface hover:bg-maroon/90"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'hi' ? 'पासवर्ड अद्यतन करें' : 'Update Password'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: Institutional Footer & Contact */}
      {activeTab === 'footer' && (
        <form
          onSubmit={handleSaveFooter}
          className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7"
        >
          <h2 className="text-lg font-bold text-maroon">
            {language === 'hi'
              ? 'संस्थागत फ़ुटर एवं संपर्क सूत्र'
              : 'Institutional Footer & Contact'}
          </h2>
          <p className="mt-1 text-xs text-brown/75">
            {language === 'hi'
              ? 'यहाँ किए गए बदलाव सार्वजनिक वेबसाइट के फ़ुटर में तुरंत प्रदर्शित होते हैं।'
              : 'Changes saved here immediately update the public website footer.'}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="footer-email"
                className="block text-xs font-semibold text-brown"
              >
                {language === 'hi' ? 'संस्थागत ईमेल' : 'Contact Email'}
              </label>
              <input
                id="footer-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className={`${inputClass} font-['Inter']`}
              />
            </div>
            <div>
              <label
                htmlFor="footer-phone"
                className="block text-xs font-semibold text-brown"
              >
                {language === 'hi' ? 'संपर्क दूरभाष' : 'Contact Phone'}
              </label>
              <input
                id="footer-phone"
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="footer-address"
                className="block text-xs font-semibold text-brown"
              >
                {language === 'hi'
                  ? 'कार्यालय पता प्लेसहोल्डर'
                  : 'Office Address Placeholder'}
              </label>
              <input
                id="footer-address"
                type="text"
                value={contactAddress}
                onChange={(e) => setContactAddress(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="footer-hours"
                className="block text-xs font-semibold text-brown"
              >
                {language === 'hi' ? 'कार्यालय समय' : 'Office Hours'}
              </label>
              <input
                id="footer-hours"
                type="text"
                value={contactHours}
                onChange={(e) => setContactHours(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="footer-note-en"
                className="block text-xs font-semibold text-brown"
              >
                Footer Mission Note (English)
              </label>
              <textarea
                id="footer-note-en"
                rows={3}
                value={footerNoteEn}
                onChange={(e) => setFooterNoteEn(e.target.value)}
                className={`${inputClass} font-['Inter']`}
              />
            </div>
            <div>
              <label
                htmlFor="footer-note-hi"
                className="block text-xs font-semibold text-brown"
              >
                फ़ुटर उद्देश्य विवरण (हिंदी)
              </label>
              <textarea
                id="footer-note-hi"
                rows={3}
                value={footerNoteHi}
                onChange={(e) => setFooterNoteHi(e.target.value)}
                className={`${inputClass} font-['Noto_Sans_Devanagari']`}
              />
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface hover:bg-maroon/90"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === 'hi'
                  ? 'फ़ुटर सेटिंग्स सहेजें'
                  : 'Save Footer & Contact Settings'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Punyarjak (Patrons) */}
      {activeTab === 'patrons' && (
        <section className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
          <div className="flex flex-col gap-3 border-b border-brown/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-maroon">
                {language === 'hi'
                  ? `पुण्यार्जक प्रबंधन (${punyarjaks.length})`
                  : `Punyarjak — Homepage Patrons (${punyarjaks.length})`}
              </h2>
              <p className="mt-0.5 text-xs text-brown/75">
                {language === 'hi'
                  ? 'मुख्य पृष्ठ पर अधिकतम 10 पुण्यार्जक (5×2 ग्रिड) प्रदर्शित होते हैं। यहाँ किए गए परिवर्तन तुरंत लागू होंगे।'
                  : 'Up to 10 patrons render in the Homepage 5×2 Punyarjak grid. Changes reflect immediately.'}
              </p>
            </div>
            <button
              type="button"
              onClick={openAddPatron}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === 'hi' ? '+ पुण्यार्जक जोड़ें' : '+ Add Patron'}
              </span>
            </button>
          </div>

          {/* Add / Edit Patron Form */}
          {patronFormOpen && (
            <form
              onSubmit={handleSavePatron}
              className="mt-5 rounded-lg border border-saffron/45 bg-cream/70 p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-maroon">
                  {editingPatronId
                    ? language === 'hi'
                      ? 'पुण्यार्जक संपादित करें'
                      : 'Edit Patron'
                    : language === 'hi'
                      ? 'नया पुण्यार्जक जोड़ें'
                      : 'Add New Patron'}
                </h3>
                <button
                  type="button"
                  onClick={() => setPatronFormOpen(false)}
                  aria-label="Close patron form"
                  className="text-brown/65 hover:text-maroon"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    Name (English) <span className="text-maroon">*</span>
                  </label>
                  <input
                    type="text"
                    value={patronNameEn}
                    onChange={(e) => {
                      setPatronNameEn(e.target.value);
                      setPatronError('');
                    }}
                    placeholder="e.g., Shri Rajesh Jain"
                    className={`${inputClass} font-['Inter']`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    नाम (हिंदी)
                  </label>
                  <input
                    type="text"
                    value={patronNameHi}
                    onChange={(e) => setPatronNameHi(e.target.value)}
                    placeholder="उदा. श्री राजेश जैन"
                    className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    City (English) <span className="text-maroon">*</span>
                  </label>
                  <input
                    type="text"
                    value={patronCityEn}
                    onChange={(e) => {
                      setPatronCityEn(e.target.value);
                      setPatronError('');
                    }}
                    placeholder="e.g., Jaipur"
                    className={`${inputClass} font-['Inter']`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    नगर (हिंदी)
                  </label>
                  <input
                    type="text"
                    value={patronCityHi}
                    onChange={(e) => setPatronCityHi(e.target.value)}
                    placeholder="उदा. जयपुर"
                    className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-brown">
                    {language === 'hi'
                      ? 'छायाचित्र URL (वैकल्पिक)'
                      : 'Photo URL (Optional)'}
                  </label>
                  <input
                    type="url"
                    value={patronPhotoUrl}
                    onChange={(e) => setPatronPhotoUrl(e.target.value)}
                    placeholder="https://..."
                    className={`${inputClass} font-['Inter']`}
                  />
                </div>
              </div>

              {patronError && (
                <p role="alert" className="mt-2 text-xs font-semibold text-maroon">
                  {patronError}
                </p>
              )}

              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPatronFormOpen(false)}
                  className="rounded border border-brown/30 bg-surface px-4 py-2 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {language === 'hi' ? 'सहेजें' : 'Save Patron'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* Patrons Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {punyarjaks.map((patron) => {
              const nameText = patron.nameLocalized
                ? pickText(patron.nameLocalized)
                : patron.name;
              const cityText = patron.cityLocalized
                ? pickText(patron.cityLocalized)
                : patron.city;

              return (
                <div
                  key={patron.id}
                  className="flex items-center gap-3.5 rounded-lg border border-saffron/25 bg-cream/40 p-3.5"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-saffron/70 bg-surface">
                    {patron.photoUrl &&
                    /^https?:\/\//i.test(patron.photoUrl) &&
                    !failedPatronImgIds[patron.id] ? (
                      <img
                        src={patron.photoUrl}
                        alt={nameText}
                        onError={() =>
                          setFailedPatronImgIds((prev) => ({
                            ...prev,
                            [patron.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        className="h-6 w-6 text-brown/40"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-brown">
                      {nameText}
                    </p>
                    <p className="truncate text-xs text-brown/70">{cityText}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditPatron(patron)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:underline"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>{language === 'hi' ? 'संपादित' : 'Edit'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void removePatron(patron.id)
                            .then(() =>
                              flashNotice(
                                language === 'hi'
                                  ? 'पुण्यार्जक सूची से हटाया गया।'
                                  : 'Patron removed from Homepage.'
                              )
                            )
                            .catch((err) =>
                              flashError(err, 'Failed to remove patron.')
                            );
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brown/65 hover:text-maroon"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>{language === 'hi' ? 'हटाएँ' : 'Remove'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
