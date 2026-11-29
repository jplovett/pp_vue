// Thin wrapper over the Power Pages Web API (/_api/...).
// Each table you call needs table permissions + web roles, and the
// Webapi/<table>/enabled and Webapi/<table>/fields site settings.

let cachedToken: string | null = null

/** Anti-forgery token required on POST/PATCH/DELETE. Fetched from /_layout/tokenhtml. */
async function getRequestVerificationToken(): Promise<string> {
  if (cachedToken) return cachedToken
  const res = await fetch('/_layout/tokenhtml', { credentials: 'same-origin' })
  const html = await res.text()
  const match = html.match(/value="([^"]+)"/)
  if (!match) throw new Error('Could not read __RequestVerificationToken from /_layout/tokenhtml')
  cachedToken = match[1]
  return cachedToken
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
  }
  if (method !== 'GET') {
    headers['__RequestVerificationToken'] = await getRequestVerificationToken()
    headers['Content-Type'] = 'application/json'
  }
  const res = await fetch(`/_api/${path.replace(/^\//, '')}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status} ${await res.text()}`)
  return (res.status === 204 ? undefined : await res.json()) as T
}

export const webApi = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  patch: (path: string, body: unknown) => request<void>('PATCH', path, body),
  delete: (path: string) => request<void>('DELETE', path),
}
