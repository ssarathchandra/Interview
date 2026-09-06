import { auth } from '../config/firebase';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

export class ApiClient {
  private static async getAuthHeaders(): Promise<Record<string, string>> {
    const currentUser = auth.currentUser;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (currentUser) {
      try {
        const token = await currentUser.getIdToken();
        headers['Authorization'] = `Bearer ${token}`;
      } catch (error) {
        console.warn('Failed to retrieve Firebase ID token:', error);
      }
    } else {
      headers['Authorization'] = 'Bearer dev_mock_token';
    }

    return headers;
  }

  static async request<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const authHeaders = await this.getAuthHeaders();
    const isFormData = options.body instanceof FormData;

    if (isFormData) {
      delete authHeaders['Content-Type'];
    }

    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${cleanEndpoint}`;

    const config: RequestInit = {
      ...options,
      headers: {
        ...authHeaders,
        ...(options.headers || {}),
      },
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'HTTP Request Failed' }));
      throw new Error(errorData.error || errorData.message || `Request failed with status ${response.status}`);
    }

    return response.json();
  }

  static get<T = any>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'GET', headers });
  }

  static post<T = any>(endpoint: string, body?: any, headers?: Record<string, string>) {
    const isFormData = body instanceof FormData;
    return this.request<T>(endpoint, {
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body),
      headers,
    });
  }

  static put<T = any>(endpoint: string, body?: any, headers?: Record<string, string>) {
    const isFormData = body instanceof FormData;
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: isFormData ? body : JSON.stringify(body),
      headers,
    });
  }

  static delete<T = any>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'DELETE', headers });
  }
}

export default ApiClient;
