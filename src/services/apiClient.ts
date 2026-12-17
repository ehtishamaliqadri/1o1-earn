import { API_CONFIG } from './apiConfig';

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/**
 * Centralized API Client prepared for Phase 2 backend integration.
 * In Phase 1 (Demo Mode), callers route through demoRepository while
 * preserving the exact { ok, data / error } contract and Bearer token flow.
 */
class ApiClient {
  private baseUrl: string = API_CONFIG.baseUrl;
  private accessToken: string | null = null;

  setBaseUrl(url: string) {
    this.baseUrl = url.replace(/\/+$/, '');
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    if (API_CONFIG.mode === 'demo') {
      return {
        ok: false,
        error: {
          code: 'DEMO_MODE_ACTIVE',
          message: `Phase 1 Demo Mode is active. Endpoint ${endpoint} is queued for Phase 2 backend integration.`,
        },
      };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

    try {
      const headers = new Headers(options.headers);
      headers.set('Content-Type', 'application/json');
      if (this.accessToken) {
        headers.set('Authorization', `Bearer ${this.accessToken}`);
      }

      const fetchFn = globalThis.fetch.bind(globalThis);
      const response = await fetchFn(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      const rawText = await response.text();
      let payload: { ok?: boolean; data?: unknown; error?: { code: string; message: string } } | null = null;
      if (rawText) {
        try {
          payload = JSON.parse(rawText);
        } catch {
          payload = null;
        }
      }

      if (!response.ok || payload?.ok === false) {
        return {
          ok: false,
          error: payload?.error ?? {
            code: `HTTP_${response.status}`,
            message: 'Server request failed.',
          },
        };
      }
      return { ok: true, data: (payload?.data ?? payload) as T };
    } catch (err) {
      return {
        ok: false,
        error: {
          code: 'NETWORK_ERROR',
          message: err instanceof Error ? err.message : 'Unable to reach API server.',
        },
      };
    } finally {
      window.clearTimeout(timer);
    }
  }
}

export const apiClient = new ApiClient();
