const basePath = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function appHref(path = '/') {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${basePath}${normalized}`
}

export function appRoutePath() {
  const { pathname } = window.location
  const path =
    basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))
      ? pathname.slice(basePath.length)
      : pathname

  return path.startsWith('/') ? path : `/${path}`
}
