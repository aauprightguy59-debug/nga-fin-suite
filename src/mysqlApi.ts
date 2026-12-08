type ApiOptions = {
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  query?: Record<string, string>;
};

type ApiResponse = { error?: string; csrfToken?: string };

let csrfToken = '';

export async function mysqlApi<T>(action: string, options: ApiOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const url = new URL('/api.php', window.location.origin);
  url.searchParams.set('action', action);
  for (const [key, value] of Object.entries(options.query ?? {})) url.searchParams.set(key, value);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: method === 'POST' ? JSON.stringify(options.body ?? {}) : undefined,
    });
  } catch {
    throw new Error('The MySQL API is unreachable. Check that the PHP API is deployed to this site.');
  }

  let payload: ApiResponse & Record<string, unknown>;
  try {
    payload = await response.json() as ApiResponse & Record<string, unknown>;
  } catch {
    throw new Error('The API did not return JSON. Make sure the site is running on the cPanel PHP host.');
  }

  if (typeof payload.csrfToken === 'string') csrfToken = payload.csrfToken;
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
  return payload as T;
}
