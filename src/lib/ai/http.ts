import "server-only";

import { NextResponse } from "next/server";
import type { ApiError, ApiResult } from "@/lib/types";

const STATUS_BY_CODE: Record<ApiError["code"], number> = {
  BAD_INPUT: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  TOO_LARGE: 413,
  NO_TEXT: 422,
  RATE_LIMITED: 429,
  AI_FAILED: 502,
};

/** Maps an ApiError code to its HTTP status code. */
export function statusForApiError(code: ApiError["code"]): number {
  return STATUS_BY_CODE[code] ?? 500;
}

/** Returns a typed ApiResult success JSON response. */
export function apiOk<T>(data: T, status = 200): NextResponse<ApiResult<T>> {
  return NextResponse.json({ ok: true, data }, { status });
}

/** Returns a typed ApiResult error JSON response with the matching HTTP status. */
export function apiFail<T = never>(
  error: ApiError,
  status = statusForApiError(error.code)
): NextResponse<ApiResult<T>> {
  return NextResponse.json({ ok: false, error }, { status });
}
