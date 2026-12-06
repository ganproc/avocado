import { getActing } from "./acting";

export class ApiError extends Error {
  readonly status: number;
  /** The server's own reason, such as `forbidden` or `last-admin`. */
  readonly code?: string;
  /** For a `forbidden`, the permission that was missing. */
  readonly permission?: string;

  constructor(message: string, status: number, code?: string, permission?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.permission = permission;
  }
}

const headers = (extra?: Record<string, string>) => ({
  accept: "application/json",
  "x-avocado-user": getActing(),
  ...extra,
});

async function fail(response: Response, path: string): Promise<never> {
  let code: string | undefined;
  let permission: string | undefined;
  try {
    const body = (await response.json()) as { error?: string; permission?: string };
    code = body.error;
    permission = body.permission;
  } catch {
    // Not every refusal carries a body.
  }
  throw new ApiError(`${response.status} on ${path}`, response.status, code, permission);
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: headers() });
  if (!response.ok) return fail(response, path);
  return (await response.json()) as T;
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: headers({ "content-type": "application/json" }),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) return fail(response, path);
  return (await response.json()) as T;
}

export const postJson = <T>(path: string, body: unknown) => send<T>("POST", path, body);
export const patchJson = <T>(path: string, body: unknown) => send<T>("PATCH", path, body);
export const deleteJson = <T>(path: string) => send<T>("DELETE", path);
