export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: Record<string, string>;
  public readonly isRetryable: boolean;

  constructor(params: {
    code: string;
    message: string;
    status?: number;
    details?: Record<string, string>;
    isRetryable?: boolean;
  }) {
    super(params.message);
    this.name = 'AppError';
    this.code = params.code;
    this.status = params.status ?? 0;
    this.details = params.details;
    this.isRetryable = params.isRetryable ?? false;
  }
}

export const ErrorCodes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  MODEL_LOAD_FAILED: 'MODEL_LOAD_FAILED',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  STORAGE_ERROR: 'STORAGE_ERROR',
  FACE_NOT_DETECTED: 'FACE_NOT_DETECTED',
  UNKNOWN: 'UNKNOWN',
} as const;
