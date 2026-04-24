import type { ApiMeta, ApiResponse, FailureResponse, SuccessResponse } from "./types";

function createMeta(requestId?: string): ApiMeta {
  return {
    requestId,
    timestamp: new Date().toISOString(),
  };
}

export function ok<T>(data: T, requestId?: string): SuccessResponse<T> {
  return {
    success: true,
    data,
    error: null,
    meta: createMeta(requestId),
  };
}

export function fail(
  code: string,
  message: string,
  details?: unknown,
  requestId?: string,
): FailureResponse {
  return {
    success: false,
    data: null,
    error: {
      code,
      message,
      details,
    },
    meta: createMeta(requestId),
  };
}

export type { ApiResponse };
