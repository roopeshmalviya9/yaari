import { AppError, ErrorCodes } from '../../errors/AppError';

export function createApiError(status: number, body?: { code?: string; message?: string; details?: Record<string, string> }): AppError {
  const code = body?.code ?? getDefaultCode(status);
  const message = body?.message ?? getDefaultMessage(status);
  return new AppError({
    code,
    message,
    status,
    details: body?.details,
    isRetryable: status >= 500 || status === 0,
  });
}

function getDefaultCode(status: number): string {
  if (status === 0) return ErrorCodes.NETWORK_ERROR;
  if (status === 401) return ErrorCodes.UNAUTHORIZED;
  if (status === 403) return ErrorCodes.FORBIDDEN;
  if (status === 404) return ErrorCodes.NOT_FOUND;
  if (status >= 500) return ErrorCodes.INTERNAL_ERROR;
  return ErrorCodes.UNKNOWN;
}

function getDefaultMessage(status: number): string {
  if (status === 0) return 'No internet connection';
  if (status === 401) return 'Session expired. Please log in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'The requested resource was not found.';
  if (status >= 500) return 'Server error. Please try again later.';
  return 'Something went wrong. Please try again.';
}
