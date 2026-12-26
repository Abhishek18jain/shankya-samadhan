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

function resolveApiBaseUrl(): string {
  const raw = (
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    'http://localhost:5000/api/v1'
  )
    .trim()
    .replace(/\/+$/, '');

  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}

const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(
    status: number,
    message: string,
    code?: string,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type QueryParams = Record<string, string | number | boolean | undefined | null>;

function buildUrl(path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
    query?: QueryParams;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const { method = 'GET', body, query, signal } = options;

  const response = await fetch(buildUrl(path, query), {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const errBody = payload as {
      error?: string;
      code?: string;
      details?: unknown;
    } | null;
    throw new ApiError(
      response.status,
      errBody?.error ?? `Request failed with status ${response.status}`,
      errBody?.code,
      errBody?.details
    );
  }

  return payload as T;
}

// ============================================================================
// Response & Payload DTOs
// ============================================================================
export interface AdminAuthResponse {
  admin: {
    id: string;
    email: string;
    displayName: string;
    role: 'admin';
  };
}

export interface PaginatedAnswersResponse {
  items: Answer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedSubmissionsResponse {
  items: Submission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PublicHomeResponse {
  recentAnswers: Answer[];
  categories: Category[];
  punyarjaks: Punyarjak[];
  settings: SiteSettings | null;
}

export interface PaginatedSessionsResponse {
  items: Session[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PublicSessionDetailResponse {
  session: Session;
  items: Answer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PublicAnswerDetailResponse {
  answer: Answer;
  session: Session | null;
  category: Category | null;
  related: Answer[];
}

export interface DashboardResponse {
  kpis: {
    totalSubmissions: number;
    pendingSubmissions: number;
    publishedAnswers: number;
    draftAnswers: number;
    totalSessions: number;
  };
  recentSubmissions: Submission[];
  recentAnswers: Answer[];
}

export interface SessionWithCount extends Session {
  linkedQACount?: number;
}

// ============================================================================
// Typed API Client
// ============================================================================
export const api = {
  health: () =>
    request<{ status: string; service: string; timestamp: string }>('/health'),

  public: {
    getHome: () => request<PublicHomeResponse>('/public/home'),

    getCategories: () =>
      request<{ items: Category[] }>('/public/categories'),

    getSessions: (
      params?: {
        page?: number;
        limit?: number;
      },
      options?: { signal?: AbortSignal }
    ) =>
      request<PaginatedSessionsResponse>('/public/sessions', {
        query: params,
        signal: options?.signal,
      }),

    getSessionById: (
      id: string,
      params?: {
        page?: number;
        limit?: number;
      },
      options?: { signal?: AbortSignal }
    ) =>
      request<PublicSessionDetailResponse>(
        `/public/sessions/${encodeURIComponent(id)}`,
        {
          query: params,
          signal: options?.signal,
        }
      ),

    getAnswers: (
      params?: {
        q?: string;
        category?: string;
        sessionId?: string;
        dateFrom?: string;
        dateTo?: string;
        sort?: 'newest' | 'oldest';
        page?: number;
        limit?: number;
      },
      options?: { signal?: AbortSignal }
    ) =>
      request<PaginatedAnswersResponse>('/public/answers', {
        query: params,
        signal: options?.signal,
      }),

    getAnswerById: (id: string) =>
      request<PublicAnswerDetailResponse>(
        `/public/answers/${encodeURIComponent(id)}`
      ),

    submitJigyasa: (payload: {
      name: string;
      address: string;
      question: string;
      phone?: string;
      email?: string;
    }) =>
      request<{ referenceCode: string; submission: Submission }>(
        '/public/submissions',
        { method: 'POST', body: payload }
      ),

    getPunyarjaks: () =>
      request<{ items: Punyarjak[] }>('/public/punyarjaks'),

    getSettings: () =>
      request<{ settings: SiteSettings | null }>('/public/settings'),
  },

  auth: {
    login: (email: string, password: string) =>
      request<AdminAuthResponse>('/auth/login', {
        method: 'POST',
        body: { email, password },
      }),

    logout: () =>
      request<{ success: boolean }>('/auth/logout', { method: 'POST' }),

    me: () => request<AdminAuthResponse>('/auth/me'),

    updateProfile: (payload: AdminProfile) =>
      request<AdminAuthResponse>('/auth/profile', {
        method: 'PATCH',
        body: payload,
      }),

    updatePassword: (currentPassword: string, newPassword: string) =>
      request<{ success: boolean }>('/auth/password', {
        method: 'PATCH',
        body: { currentPassword, newPassword },
      }),
  },

  admin: {
    getDashboard: () => request<DashboardResponse>('/admin/dashboard'),

    // Submissions
    getSubmissions: (
      params?: {
        q?: string;
        status?: string;
        dateFrom?: string;
        dateTo?: string;
        sort?: 'newest' | 'oldest';
        page?: number;
        limit?: number;
        ids?: string;
      },
      options?: { signal?: AbortSignal }
    ) =>
      request<PaginatedSubmissionsResponse>('/admin/submissions', {
        query: params,
        signal: options?.signal,
      }),

    getSubmissionById: (id: string) =>
      request<{ submission: Submission }>(
        `/admin/submissions/${encodeURIComponent(id)}`
      ),

    updateSubmission: (
      id: string,
      payload: { status?: SubmissionStatus; internalNote?: string }
    ) =>
      request<{ submission: Submission }>(
        `/admin/submissions/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: payload }
      ),

    // Sessions
    getSessions: (params?: {
      q?: string;
      status?: string;
      dateFrom?: string;
    }) =>
      request<{ items: SessionWithCount[] }>('/admin/sessions', {
        query: params,
      }),

    getSessionById: (id: string) =>
      request<{ session: SessionWithCount; answers: Answer[] }>(
        `/admin/sessions/${encodeURIComponent(id)}`
      ),

    createSession: (payload: {
      title: BilingualText;
      sessionDate: string;
      youtubeUrl: string;
      youtubeVideoId?: string;
      status?: SessionStatus;
      description?: string;
      location?: BilingualText;
    }) =>
      request<{ session: SessionWithCount }>('/admin/sessions', {
        method: 'POST',
        body: payload,
      }),

    updateSession: (
      id: string,
      payload: Partial<{
        title: BilingualText;
        sessionDate: string;
        youtubeUrl: string;
        youtubeVideoId: string;
        status: SessionStatus;
        description: string;
        location: BilingualText;
      }>
    ) =>
      request<{ session: SessionWithCount }>(
        `/admin/sessions/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: payload }
      ),

    deleteSession: (id: string) =>
      request<{ success: boolean }>(
        `/admin/sessions/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      ),

    // Answers & Drafts
    getAnswers: (params?: {
      status?: string;
      sessionId?: string;
      categoryId?: string;
      q?: string;
      readiness?: 'ready' | 'needs_translation';
    }) =>
      request<{ items: Answer[] }>('/admin/answers', { query: params }),

    getAnswerById: (id: string) =>
      request<{ answer: Answer }>(`/admin/answers/${encodeURIComponent(id)}`),

    createAnswer: (payload: {
      sessionId: string;
      categoryId: string;
      question: BilingualText;
      answer: BilingualText;
      startTimeSec: number;
      endTimeSec: number;
      status?: AnswerStatus;
      revisionSummary?: string;
    }) =>
      request<{ answer: Answer }>('/admin/answers', {
        method: 'POST',
        body: payload,
      }),

    bulkCreateAnswers: (payload: {
      sessionId: string;
      items: Array<{
        categoryId: string;
        question: BilingualText;
        answer: BilingualText;
        startTimeSec: number;
        endTimeSec: number;
      }>;
    }) =>
      request<{ items: Answer[] }>('/admin/answers/bulk', {
        method: 'POST',
        body: payload,
      }),

    updateAnswer: (
      id: string,
      payload: Partial<{
        sessionId: string;
        categoryId: string;
        question: BilingualText;
        answer: BilingualText;
        startTimeSec: number;
        endTimeSec: number;
        status: AnswerStatus;
        revisionSummary: string;
      }>
    ) =>
      request<{ answer: Answer }>(`/admin/answers/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: payload,
      }),

    deleteAnswer: (id: string) =>
      request<{ success: boolean }>(
        `/admin/answers/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      ),

    // Categories
    getCategories: () =>
      request<{ items: Category[] }>('/admin/categories'),

    createCategory: (payload: {
      name: BilingualText;
      description?: BilingualText;
      displayOrder?: number;
    }) =>
      request<{ category: Category }>('/admin/categories', {
        method: 'POST',
        body: payload,
      }),

    updateCategory: (
      id: string,
      payload: Partial<{
        name: BilingualText;
        description: BilingualText;
        displayOrder: number;
      }>
    ) =>
      request<{ category: Category }>(
        `/admin/categories/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: payload }
      ),

    deleteCategory: (id: string) =>
      request<{ success: boolean }>(
        `/admin/categories/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      ),

    // Punyarjak (Patrons)
    getPunyarjaks: () =>
      request<{ items: Punyarjak[] }>('/admin/punyarjaks'),

    createPunyarjak: (payload: {
      name: string;
      city: string;
      nameLocalized?: BilingualText;
      cityLocalized?: BilingualText;
      photoUrl?: string;
      displayOrder?: number;
    }) =>
      request<{ punyarjak: Punyarjak }>('/admin/punyarjaks', {
        method: 'POST',
        body: payload,
      }),

    updatePunyarjak: (
      id: string,
      payload: Partial<{
        name: string;
        city: string;
        nameLocalized: BilingualText;
        cityLocalized: BilingualText;
        photoUrl: string;
        displayOrder: number;
      }>
    ) =>
      request<{ punyarjak: Punyarjak }>(
        `/admin/punyarjaks/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: payload }
      ),

    deletePunyarjak: (id: string) =>
      request<{ success: boolean }>(
        `/admin/punyarjaks/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      ),

    // Site Settings
    getSettings: () =>
      request<{ settings: SiteSettings }>('/admin/settings'),

    updateSettings: (payload: Partial<SiteSettings>) =>
      request<{ settings: SiteSettings }>('/admin/settings', {
        method: 'PATCH',
        body: payload,
      }),
  },
};
