export class RequestError extends Error {
  constructor(
    message: string,
    readonly code?: string
  ) {
    super(message);
  }
}

/** fetch for our JSON APIs; always rejects with a message fit to show. */
export async function apiRequest<T>(
  url: string,
  init: RequestInit & { json?: unknown }
): Promise<T> {
  const { json, ...options } = init;
  if (json !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(json);
  }

  const response = await fetch(url, options).catch(() => {
    throw new RequestError("Network error. Check your connection and retry.");
  });
  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new RequestError(
      data?.error ||
        (response.status === 413
          ? "Those photos are too large to upload at once. Add fewer at a time."
          : `Request failed (${response.status}). Please try again.`),
      data?.code
    );
  }

  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong";
}
