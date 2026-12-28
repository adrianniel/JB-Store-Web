import type { ApiErrorResponse } from '../types/api';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002/api'
).replace(/\/$/, '');

/** Fired when the server says the login session is gone (expired, logged out, disabled). */
export const SESSION_EXPIRED_EVENT = 'jbstore-session-expired';

export class ApiClientError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly payload: ApiErrorResponse | undefined,
  ) {
    super(
      payload?.message ??
        (statusCode === 0
          ? 'No connection to the server. Check the internet, then press the button again. It will not be saved twice.'
          : 'The request could not be completed.'),
    );
    this.name = 'ApiClientError';
  }
}

/*
 * A save whose answer never arrived may or may not have reached the server. Its key is kept, so
 * pressing the button again (or refreshing the page first) sends the same key, and the server
 * gives the first answer back instead of recording it twice.
 */
const UNANSWERED_KEY = 'jbstore_unanswered';
/** After this long, the same form filled in the same way is a new record. */
const UNANSWERED_MINUTES = 10;
/** A connection this slow is treated as dropped, so the screen never stays on "Saving…". */
const TIMEOUT_MS = 30_000;
const RETRY_AFTER_MS = 1_000;

type Unanswered = Record<string, { key: string; at: number }>;

function readUnanswered(): Unanswered {
  try {
    const saved = JSON.parse(sessionStorage.getItem(UNANSWERED_KEY) ?? '{}') as Unanswered;
    const oldest = Date.now() - UNANSWERED_MINUTES * 60_000;
    return Object.fromEntries(Object.entries(saved).filter(([, entry]) => entry.at > oldest));
  } catch {
    return {};
  }
}

function setUnanswered(what: string, key: string | null) {
  const saved = readUnanswered();
  if (key) saved[what] = { key, at: Date.now() };
  else delete saved[what];
  sessionStorage.setItem(UNANSWERED_KEY, JSON.stringify(saved));
}

const newKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');

const send = (path: string, options: RequestInit, key?: string) =>
  fetch(`${API_BASE_URL}${path}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...options,
    // Sends the httpOnly session cookie; the browser never sees the token itself.
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(key ? { 'X-Request-Key': key } : {}),
      ...options.headers,
    },
  });

/** Sends a save with its key, and once more by itself when no answer came. */
async function sendSave(path: string, options: RequestInit, sameAs?: string): Promise<Response> {
  const what = `${options.method} ${path} ${sameAs ?? String(options.body ?? '')}`;
  const key = readUnanswered()[what]?.key ?? newKey();
  setUnanswered(what, key);
  let response: Response;
  try {
    response = await send(path, options, key);
  } catch {
    await new Promise((resolve) => window.setTimeout(resolve, RETRY_AFTER_MS));
    response = await send(path, options, key);
  }
  // 5xx may come from the host in front of the server: the save may still have gone through.
  if (response.status < 500) setUnanswered(what, null);
  return response;
}

/**
 * `sameAs` says what makes two saves the same one, when that is not the whole body (a sale is the
 * same sale when only the cash received was typed again).
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  sameAs?: string,
): Promise<T> {
  const isSave = !!options.method && options.method !== 'GET' && !path.startsWith('/auth/');
  let response: Response;
  try {
    response = await (isSave ? sendSave(path, options, sameAs) : send(path, options));
  } catch {
    throw new ApiClientError(0, undefined);
  }

  if (!response.ok) {
    let payload: ApiErrorResponse | undefined;
    try {
      payload = (await response.json()) as ApiErrorResponse;
    } catch {
      payload = undefined;
    }
    if (response.status === 401 && !path.startsWith('/auth/login')) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    throw new ApiClientError(response.status, payload);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
