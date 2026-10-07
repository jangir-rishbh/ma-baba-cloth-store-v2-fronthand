// Shared helpers to surface backend connection / server errors across the app.
//
// Any network failure, server-side (5xx) error, or unreadable response
// dispatches a "backend-error" window event. The <BackendStatusBanner />
// component listens for it and warns the user to contact the administrator.

export const BACKEND_ERROR_EVENT = "backend-error";

export type BackendErrorDetail = {
  message?: string;
  endpoint?: string;
  status?: number;
};

/**
 * Unified user-facing warning shown whenever the backend is unreachable or a
 * server/code error occurs. We intentionally avoid developer-speak like
 * "backend not running" — users only see this single friendly message.
 */
export const DEFAULT_BACKEND_ERROR_MESSAGE =
  "Server error. Please contact the administrator.";

export const CONTACT_ADMIN_MESSAGE =
  "Please contact the administrator.";

export const SERVER_ERROR_MESSAGE =
  "Server error. Please contact the administrator.";

export function notifyBackendError(detail?: BackendErrorDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<BackendErrorDetail>(BACKEND_ERROR_EVENT, { detail })
  );
}

/**
 * fetch() wrapper that reports network failures (backend down, CORS, etc.)
 * to the global backend warning banner before re-throwing.
 */
export async function safeFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (err) {
    notifyBackendError({
      endpoint: typeof input === "string" ? input : undefined,
    });
    throw err;
  }
}

/** True for server-side errors (5xx) that indicate a backend/code problem. */
export function isServerError(status: number) {
  return status >= 500;
}

/** Builds a human-friendly "contact administrator" message from error detail. */
export function formatBackendErrorMessage(detail?: BackendErrorDetail): string {
  if (!detail) return DEFAULT_BACKEND_ERROR_MESSAGE;
  const parts: string[] = [];
  if (detail.status) parts.push(`Server error (${detail.status})`);
  if (detail.endpoint) parts.push(`on ${detail.endpoint}`);
  if (detail.message) parts.push(detail.message);
  const prefix = parts.length ? `${parts.join(" ")} — ` : "";
  return `${prefix}${CONTACT_ADMIN_MESSAGE}`;
}
