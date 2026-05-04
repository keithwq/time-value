const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const REQUEST_TIMEOUT = 30000;

interface RequestConfig {
  timeout?: number;
  headers?: Record<string, string>;
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class HttpClient {
  private authToken: string | null = null;

  constructor() {
    this.authToken = localStorage.getItem('token');
  }

  setAuthToken(token: string): void {
    this.authToken = token;
    localStorage.setItem('token', token);
  }

  removeAuthToken(): void {
    this.authToken = null;
    localStorage.removeItem('token');
  }

  private getHeaders(customHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    return headers;
  }

  private async request<T>(
    method: string,
    url: string,
    data?: any,
    config?: RequestConfig
  ): Promise<T> {
    const fullUrl = `${API_BASE_URL}${url}`;
    const timeout = config?.timeout || REQUEST_TIMEOUT;
    const headers = this.getHeaders(config?.headers);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const options: RequestInit = {
        method,
        headers,
        signal: controller.signal,
      };

      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        options.body = JSON.stringify(data);
      }

      const response = await fetch(fullUrl, options);

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || result.error || `HTTP ${response.status}`);
      }

      // Normalize backend format { code, message, data } → { success, data, error, message }
      if (typeof result.code === 'number') {
        return {
          success: result.code === 0,
          data: result.data,
          message: result.message,
          error: result.code !== 0 ? result.message : undefined,
        } as T;
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('请求超时');
        }
        throw error;
      }
      throw new Error('网络请求失败');
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async get<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('GET', url, undefined, config);
  }

  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>('POST', url, data, config);
  }

  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>('PUT', url, data, config);
  }

  async patch<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>('PATCH', url, data, config);
  }

  async delete<T = any>(url: string, config?: RequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, undefined, config);
  }
}

export const http = new HttpClient();
export type { ApiResponse, RequestConfig };
