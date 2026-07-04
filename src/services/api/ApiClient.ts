import { RequestConfig, ApiResponse } from '../../types/api';
import { AppError } from '../../errors/AppError';
import { createApiError } from './ApiError';
import { NetworkMonitor } from './NetworkMonitor';
import { SecureStorage } from '../../storage/SecureStorage';
import { config } from '../../constants/config';

type Interceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
type ErrorInterceptor = (error: AppError) => AppError | Promise<AppError>;

export class ApiClient {
  private static baseUrl = config.api.baseUrl;
  private static timeout = config.api.timeout;
  private static requestInterceptors: Interceptor[] = [];
  private static errorInterceptors: ErrorInterceptor[] = [];

  static setBaseUrl(url: string): void {
    ApiClient.baseUrl = url;
  }

  static addRequestInterceptor(interceptor: Interceptor): void {
    ApiClient.requestInterceptors.push(interceptor);
  }

  static addErrorInterceptor(interceptor: ErrorInterceptor): void {
    ApiClient.errorInterceptors.push(interceptor);
  }

  private static async applyInterceptors(conf: RequestConfig): Promise<RequestConfig> {
    let current = { ...conf };
    for (const interceptor of ApiClient.requestInterceptors) {
      current = await interceptor(current);
    }
    return current;
  }

  private static async handleError(error: AppError): Promise<never> {
    let current = error;
    for (const interceptor of ApiClient.errorInterceptors) {
      current = await interceptor(current);
    }
    throw current;
  }

  static async request<T>(conf: RequestConfig): Promise<ApiResponse<T>> {
    const isConnected = await NetworkMonitor.checkConnectivity();
    if (!isConnected) {
      throw new AppError({
        code: 'NETWORK_ERROR',
        message: 'No internet connection. Please check your network settings.',
        isRetryable: true,
      });
    }

    const intercepted = await ApiClient.applyInterceptors(conf);
    const { url, method, body, headers, params, retries = 0, retryDelay = 1000 } = intercepted;

    let fullUrl = `${ApiClient.baseUrl}${url}`;
    if (params) {
      const searchParams = new URLSearchParams(params);
      fullUrl += `?${searchParams.toString()}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), intercepted.timeout ?? ApiClient.timeout);

    let lastError: AppError | null = null;
    const maxRetries = retries;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(fullUrl, {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          let errorBody: { code?: string; message?: string; details?: Record<string, string> } | undefined;
          try {
            errorBody = await response.json();
          } catch {

          }
          throw createApiError(response.status, errorBody);
        }

        const data = await response.json();
        return {
          data: data as T,
          status: response.status,
          message: 'Success',
        };
      } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof AppError) {
          lastError = error;
          if (!error.isRetryable || attempt >= maxRetries) {
            return ApiClient.handleError(error);
          }
        } else if (error instanceof DOMException && error.name === 'AbortError') {
          lastError = new AppError({
            code: 'TIMEOUT',
            message: 'Request timed out. Please try again.',
            isRetryable: attempt < maxRetries,
          });
          if (attempt >= maxRetries) {
            return ApiClient.handleError(lastError);
          }
        } else {
          lastError = new AppError({
            code: 'UNKNOWN',
            message: error instanceof Error ? error.message : 'An unexpected error occurred',
            isRetryable: attempt < maxRetries,
          });
          if (attempt >= maxRetries) {
            return ApiClient.handleError(lastError);
          }
        }

        if (attempt < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, retryDelay * (attempt + 1)));
        }
      }
    }

    return ApiClient.handleError(lastError ?? new AppError({
      code: 'UNKNOWN',
      message: 'An unexpected error occurred',
    }));
  }

  static async get<T>(url: string, params?: Record<string, string>, conf?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return ApiClient.request<T>({
      method: 'GET',
      url,
      params,
      ...conf,
    });
  }

  static async post<T>(url: string, body?: unknown, conf?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return ApiClient.request<T>({
      method: 'POST',
      url,
      body,
      ...conf,
    });
  }

  static async put<T>(url: string, body?: unknown, conf?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return ApiClient.request<T>({
      method: 'PUT',
      url,
      body,
      ...conf,
    });
  }

  static async patch<T>(url: string, body?: unknown, conf?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return ApiClient.request<T>({
      method: 'PATCH',
      url,
      body,
      ...conf,
    });
  }

  static async delete<T>(url: string, conf?: Partial<RequestConfig>): Promise<ApiResponse<T>> {
    return ApiClient.request<T>({
      method: 'DELETE',
      url,
      ...conf,
    });
  }
}

ApiClient.addRequestInterceptor(async (conf) => {
  const session = await SecureStorage.getObject<{ token: string }>('@yaari/auth_session');
  if (session?.token) {
    return {
      ...conf,
      headers: {
        ...conf.headers,
        Authorization: `Bearer ${session.token}`,
      },
    };
  }
  return conf;
});
