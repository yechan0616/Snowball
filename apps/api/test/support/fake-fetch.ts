type Handler = (url: URL, init?: RequestInit) => Response | Promise<Response>

export const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

export function fakeFetch(handler: Handler) {
  const calls: { url: URL; init?: RequestInit }[] = []
  const fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input)
    calls.push({ url, init })
    return handler(url, init)
  }) as typeof globalThis.fetch
  return { fetch, calls }
}
