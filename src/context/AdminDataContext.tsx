import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import type {
  AdminProfile,
  Answer,
  AnswerStatus,
  BilingualText,
  Category,
  Punyarjak,
  Session,
  SessionStatus,
  SiteSettings,
  Submission,
  SubmissionStatus,
} from '../types';

export interface SessionInput {
  title: BilingualText;
  date: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  status: SessionStatus;
  description?: string;
  location?: BilingualText;
}

export interface AnswerInput {
  sessionId: string;
  categoryId: string;
  question: BilingualText;
  answer: BilingualText;
  startTime: number;
  endTime: number;
  status: AnswerStatus;
}

export interface PatronInput {
  name: string;
  city: string;
  photoUrl: string;
  nameLocalized?: BilingualText;
  cityLocalized?: BilingualText;
}

export interface PublicSubmissionInput {
  name: string;
  address: string;
  question: string;
  phone?: string;
  email?: string;
}

interface AdminDataContextValue {
  submissions: Submission[];
  sessions: Session[];
  answers: Answer[];
  categories: Category[];
  punyarjaks: Punyarjak[];
  siteSettings: SiteSettings;
  adminProfile: AdminProfile;
  isLoadingPublic: boolean;
  publicError: string | null;
  isLoadingAdmin: boolean;
  adminError: string | null;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  // Public submission
  submitPublicJigyasa: (
    input: PublicSubmissionInput
  ) => Promise<{ referenceCode: string; submission: Submission }>;
  // Submissions
  getSubmissionById: (id: string) => Submission | undefined;
  updateSubmission: (
    id: string,
    payload: { status?: SubmissionStatus; internalNote?: string }
  ) => Promise<Submission>;
  updateSubmissionStatus: (
    id: string,
    status: SubmissionStatus
  ) => Promise<void>;
  updateSubmissionNote: (id: string, note: string) => Promise<void>;
  // Sessions
  getSessionById: (id: string) => Session | undefined;
  createSession: (input: SessionInput) => Promise<Session>;
  updateSession: (id: string, input: SessionInput) => Promise<Session>;
  // Answers
  getAnswerById: (id: string) => Answer | undefined;
  createAnswer: (
    input: AnswerInput,
    editorLabel?: string,
    summary?: string
  ) => Promise<Answer>;
  updateAnswer: (
    id: string,
    input: AnswerInput,
    editorLabel?: string,
    summary?: string
  ) => Promise<Answer>;
  bulkCreateAnswers: (
    items: Array<Omit<AnswerInput, 'status'>>
  ) => Promise<Answer[]>;
  publishAnswer: (id: string) => Promise<void>;
  unpublishAnswer: (id: string) => Promise<void>;
  // Categories
  addCategory: (name: BilingualText) => Promise<Category>;
  updateCategory: (id: string, name: BilingualText) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  // Patrons (Punyarjak)
  addPatron: (input: PatronInput) => Promise<Punyarjak>;
  updatePatron: (id: string, input: PatronInput) => Promise<void>;
  removePatron: (id: string) => Promise<void>;
  // Settings & Profile
  updateSiteSettings: (next: SiteSettings) => Promise<void>;
  updateAdminProfile: (next: AdminProfile) => Promise<void>;
  updateAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  contactEmail: 'contact-placeholder@example.org',
  contactAddress: '[Placeholder Address] Institutional Office, City, India',
  contactPhone: '+91 00000 00000 (Placeholder)',
  contactHours: 'Office Hours: [Placeholder Schedule]',
  footerNote: {
    hi: '[प्लेसहोल्डर] जिज्ञासा समाधान अक्टूबर 2026 से आयोजित सत्यापित प्रश्नोत्तर सत्रों का एक सुव्यवस्थित द्विभाषी ज्ञान संग्रहालय है।',
    en: '[Placeholder] Jigyasa Samadhan is a structured, verified bilingual Q&A knowledge archive preserving sessions from October 2026 onward.',
  },
};

const DEFAULT_ADMIN_PROFILE: AdminProfile = {
  displayName: 'Editorial Administrator',
  email: 'admin@jigyasasamadhan.org',
};

const AdminDataContext = createContext<AdminDataContextValue | undefined>(
  undefined
);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, adminUser, setAdminUser } = useAuth();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [punyarjaks, setPunyarjaks] = useState<Punyarjak[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(
    DEFAULT_ADMIN_PROFILE
  );

  const [isLoadingPublic, setIsLoadingPublic] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const isAuthenticatedRef = useRef(isAuthenticated);
  isAuthenticatedRef.current = isAuthenticated;
  const wasAuthenticatedRef = useRef(false);

  // Sync AdminProfile from authenticated user
  useEffect(() => {
    if (adminUser) {
      setAdminProfile({
        displayName: adminUser.displayName,
        email: adminUser.email,
      });
    }
  }, [adminUser]);

  const refreshPublicData = useCallback(async () => {
    setIsLoadingPublic(true);
    setPublicError(null);
    try {
      const [homeRes, sessionsRes] = await Promise.all([
        api.public.getHome(),
        api.public.getSessions(),
      ]);

      setCategories(homeRes.categories);
      setPunyarjaks(homeRes.punyarjaks);
      if (homeRes.settings) {
        setSiteSettings(homeRes.settings);
      }
      if (!isAuthenticatedRef.current) {
        setSessions(sessionsRes.items);
        setAnswers(homeRes.recentAnswers);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load public data';
      setPublicError(message);
    } finally {
      setIsLoadingPublic(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!isAuthenticatedRef.current) return;
    setIsLoadingAdmin(true);
    setAdminError(null);
    try {
      const [
        submissionsRes,
        sessionsRes,
        answersRes,
        categoriesRes,
        patronsRes,
        settingsRes,
      ] = await Promise.all([
        api.admin.getSubmissions({ page: 1, limit: 50 }),
        api.admin.getSessions(),
        api.admin.getAnswers(),
        api.admin.getCategories(),
        api.admin.getPunyarjaks(),
        api.admin.getSettings(),
      ]);

      setSubmissions(submissionsRes.items);
      setSessions(sessionsRes.items);
      setAnswers(answersRes.items);
      setCategories(categoriesRes.items);
      setPunyarjaks(patronsRes.items);
      if (settingsRes.settings) {
        setSiteSettings(settingsRes.settings);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load admin CMS data';
      setAdminError(message);
    } finally {
      setIsLoadingAdmin(false);
    }
  }, []);

  // Load public data once on startup
  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  // Load full admin data whenever authenticated; clear private/draft data on logout
  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true;
      void refreshAdminData();
    } else if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false;
      setSubmissions([]);
      setAdminError(null);
      setAnswers((prev) => prev.filter((a) => a.status === 'published'));
      setSessions((prev) => prev.filter((s) => s.status === 'published'));
      void refreshPublicData();
    }
  }, [isAuthenticated, refreshAdminData, refreshPublicData]);

  // --- Public Submission ---
  const submitPublicJigyasa = useCallback(
    async (input: PublicSubmissionInput) => {
      const res = await api.public.submitJigyasa(input);
      if (isAuthenticated) {
        setSubmissions((prev) => [res.submission, ...prev]);
      }
      return res;
    },
    [isAuthenticated]
  );

  // --- Submissions ---
  const getSubmissionById = useCallback(
    (id: string) => submissions.find((sub) => sub.id === id),
    [submissions]
  );

  const updateSubmission = useCallback(
    async (
      id: string,
      payload: { status?: SubmissionStatus; internalNote?: string }
    ): Promise<Submission> => {
      const { submission } = await api.admin.updateSubmission(id, payload);
      setSubmissions((prev) =>
        prev.map((sub) => (sub.id === id ? submission : sub))
      );
      return submission;
    },
    []
  );

  const updateSubmissionStatus = useCallback(
    async (id: string, status: SubmissionStatus) => {
      await updateSubmission(id, { status });
    },
    [updateSubmission]
  );

  const updateSubmissionNote = useCallback(
    async (id: string, note: string) => {
      await updateSubmission(id, { internalNote: note });
    },
    [updateSubmission]
  );

  // --- Sessions ---
  const getSessionById = useCallback(
    (id: string) => sessions.find((ses) => ses.id === id),
    [sessions]
  );

  const createSession = useCallback(
    async (input: SessionInput): Promise<Session> => {
      const { session } = await api.admin.createSession({
        title: input.title,
        sessionDate: input.date,
        youtubeUrl: input.youtubeUrl,
        youtubeVideoId: input.youtubeVideoId,
        status: input.status,
        description: input.description,
        location: input.location,
      });
      setSessions((prev) => [session, ...prev]);
      return session;
    },
    []
  );

  const updateSession = useCallback(
    async (id: string, input: SessionInput): Promise<Session> => {
      const { session } = await api.admin.updateSession(id, {
        title: input.title,
        sessionDate: input.date,
        youtubeUrl: input.youtubeUrl,
        youtubeVideoId: input.youtubeVideoId,
        status: input.status,
        description: input.description,
        location: input.location,
      });
      setSessions((prev) =>
        prev.map((ses) => (ses.id === id ? session : ses))
      );
      return session;
    },
    []
  );

  // --- Answers ---
  const getAnswerById = useCallback(
    (id: string) => answers.find((ans) => ans.id === id),
    [answers]
  );

  const createAnswer = useCallback(
    async (
      input: AnswerInput,
      _editorLabel?: string,
      summary?: string
    ): Promise<Answer> => {
      const { answer } = await api.admin.createAnswer({
        sessionId: input.sessionId,
        categoryId: input.categoryId,
        question: input.question,
        answer: input.answer,
        startTimeSec: input.startTime,
        endTimeSec: input.endTime,
        status: input.status,
        revisionSummary: summary,
      });
      setAnswers((prev) => [answer, ...prev]);
      return answer;
    },
    []
  );

  const updateAnswer = useCallback(
    async (
      id: string,
      input: AnswerInput,
      _editorLabel?: string,
      summary?: string
    ): Promise<Answer> => {
      const { answer } = await api.admin.updateAnswer(id, {
        sessionId: input.sessionId,
        categoryId: input.categoryId,
        question: input.question,
        answer: input.answer,
        startTimeSec: input.startTime,
        endTimeSec: input.endTime,
        status: input.status,
        revisionSummary: summary,
      });
      setAnswers((prev) => prev.map((ans) => (ans.id === id ? answer : ans)));
      return answer;
    },
    []
  );

  const bulkCreateAnswers = useCallback(
    async (items: Array<Omit<AnswerInput, 'status'>>): Promise<Answer[]> => {
      if (items.length === 0) return [];
      const sessionId = items[0].sessionId;
      const { items: created } = await api.admin.bulkCreateAnswers({
        sessionId,
        items: items.map((item) => ({
          categoryId: item.categoryId,
          question: item.question,
          answer: item.answer,
          startTimeSec: item.startTime,
          endTimeSec: item.endTime,
        })),
      });
      setAnswers((prev) => [...created, ...prev]);
      return created;
    },
    []
  );

  const publishAnswer = useCallback(async (id: string) => {
    const { answer } = await api.admin.updateAnswer(id, {
      status: 'published',
    });
    setAnswers((prev) => prev.map((ans) => (ans.id === id ? answer : ans)));
  }, []);

  const unpublishAnswer = useCallback(async (id: string) => {
    const { answer } = await api.admin.updateAnswer(id, { status: 'draft' });
    setAnswers((prev) => prev.map((ans) => (ans.id === id ? answer : ans)));
  }, []);

  // --- Categories ---
  const addCategory = useCallback(
    async (name: BilingualText): Promise<Category> => {
      const { category } = await api.admin.createCategory({ name });
      setCategories((prev) => [...prev, category]);
      return category;
    },
    []
  );

  const updateCategory = useCallback(
    async (id: string, name: BilingualText) => {
      const { category } = await api.admin.updateCategory(id, { name });
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? category : cat))
      );
    },
    []
  );

  const deleteCategory = useCallback(async (id: string) => {
    await api.admin.deleteCategory(id);
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  }, []);

  // --- Patrons (Punyarjak) ---
  const addPatron = useCallback(
    async (input: PatronInput): Promise<Punyarjak> => {
      const { punyarjak } = await api.admin.createPunyarjak({
        name: input.name,
        city: input.city,
        photoUrl: input.photoUrl,
        nameLocalized: input.nameLocalized,
        cityLocalized: input.cityLocalized,
      });
      setPunyarjaks((prev) => [...prev, punyarjak]);
      return punyarjak;
    },
    []
  );

  const updatePatron = useCallback(async (id: string, input: PatronInput) => {
    const { punyarjak } = await api.admin.updatePunyarjak(id, {
      name: input.name,
      city: input.city,
      photoUrl: input.photoUrl,
      nameLocalized: input.nameLocalized,
      cityLocalized: input.cityLocalized,
    });
    setPunyarjaks((prev) => prev.map((p) => (p.id === id ? punyarjak : p)));
  }, []);

  const removePatron = useCallback(async (id: string) => {
    await api.admin.deletePunyarjak(id);
    setPunyarjaks((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // --- Site Settings & Profile ---
  const updateSiteSettings = useCallback(async (next: SiteSettings) => {
    const { settings } = await api.admin.updateSettings(next);
    setSiteSettings(settings);
  }, []);

  const updateAdminProfile = useCallback(
    async (next: AdminProfile) => {
      const { admin } = await api.auth.updateProfile(next);
      setAdminProfile({
        displayName: admin.displayName,
        email: admin.email,
      });
      setAdminUser(admin);
    },
    [setAdminUser]
  );

  const updateAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await api.auth.updatePassword(currentPassword, newPassword);
    },
    []
  );

  const value = useMemo<AdminDataContextValue>(
    () => ({
      submissions,
      sessions,
      answers,
      categories,
      punyarjaks,
      siteSettings,
      adminProfile,
      isLoadingPublic,
      publicError,
      isLoadingAdmin,
      adminError,
      refreshPublicData,
      refreshAdminData,
      submitPublicJigyasa,
      getSubmissionById,
      updateSubmission,
      updateSubmissionStatus,
      updateSubmissionNote,
      getSessionById,
      createSession,
      updateSession,
      getAnswerById,
      createAnswer,
      updateAnswer,
      bulkCreateAnswers,
      publishAnswer,
      unpublishAnswer,
      addCategory,
      updateCategory,
      deleteCategory,
      addPatron,
      updatePatron,
      removePatron,
      updateSiteSettings,
      updateAdminProfile,
      updateAdminPassword,
    }),
    [
      submissions,
      sessions,
      answers,
      categories,
      punyarjaks,
      siteSettings,
      adminProfile,
      isLoadingPublic,
      publicError,
      isLoadingAdmin,
      adminError,
      refreshPublicData,
      refreshAdminData,
      submitPublicJigyasa,
      getSubmissionById,
      updateSubmission,
      updateSubmissionStatus,
      updateSubmissionNote,
      getSessionById,
      createSession,
      updateSession,
      getAnswerById,
      createAnswer,
      updateAnswer,
      bulkCreateAnswers,
      publishAnswer,
      unpublishAnswer,
      addCategory,
      updateCategory,
      deleteCategory,
      addPatron,
      updatePatron,
      removePatron,
      updateSiteSettings,
      updateAdminProfile,
      updateAdminPassword,
    ]
  );

  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData(): AdminDataContextValue {
  const context = useContext(AdminDataContext);
  if (!context) {
    throw new Error('useAdminData must be used within an AdminDataProvider');
  }
  return context;
}
