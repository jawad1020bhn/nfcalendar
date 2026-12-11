const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '0.0.0.0'])

function toPublicUrl(value: string | undefined): URL | undefined {
  const candidate = value?.trim()
  if (!candidate) return undefined
  try {
    const url = new URL(/^[a-zA-Z][a-zA-Z\d+.-]*:\/\//.test(candidate) ? candidate : `https://${candidate}`)
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') || LOCAL_HOSTS.has(url.hostname.toLowerCase())) return undefined
    return url
  } catch {
    return undefined
  }
}

export function getMetadataBase(siteUrl?: string, vercelProductionUrl?: string): URL | undefined {
  return toPublicUrl(siteUrl) ?? toPublicUrl(vercelProductionUrl)
}
