// Thin wrapper around $fetch that targets the Node API and attaches the JWT.
export const useApi = () => {
  const rc = useRuntimeConfig()
  const cfg = rc.public
  // During SSR use the internal address (Docker network); in the browser use the public one.
  const base = import.meta.server && rc.apiBaseInternal ? (rc.apiBaseInternal as string) : cfg.apiBase
  const token = useCookie<string | null>('token', { maxAge: 60 * 60 * 24 * 7, sameSite: 'lax' })

  const api = async <T = any>(path: string, opts: any = {}): Promise<T> => {
    try {
      return await $fetch<T>(base + '/api' + path, {
        ...opts,
        headers: { ...(opts.headers || {}), ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}) },
      })
    } catch (e: any) {
      throw new Error(e?.data?.error || e?.message || 'Request failed')
    }
  }

  const assetUrl = (u?: string | null) => (!u ? '' : u.startsWith('/uploads') || u.startsWith('/assets') ? cfg.apiBase + u : u)

  return { api, assetUrl, apiBase: cfg.apiBase }
}
