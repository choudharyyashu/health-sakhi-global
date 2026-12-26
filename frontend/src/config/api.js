const rawBaseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

/**
 * Resolves an API path against VITE_API_URL when configured,
 * falling back to relative paths for local Vite proxy / same-origin hosting.
 */
export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return rawBaseUrl ? `${rawBaseUrl}${normalizedPath}` : normalizedPath;
}

/** Category photos are either bundled (/assets/...) or uploaded by an admin (/api/...). */
export function categoryImageSrc(imageUrl) {
  return imageUrl?.startsWith('/api/') ? apiUrl(imageUrl) : imageUrl || '';
}
