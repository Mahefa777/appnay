const configuredApiUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'https://salama-150p.onrender.com/api';

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/i, '');

export function resolveBackendUrl(path) {
  if (!path || typeof path !== 'string') return null;
  if (path.startsWith('data:') || path.startsWith('blob:')) return path;

  if (/^https?:\/\//i.test(path)) {
    try {
      const parsed = new URL(path);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}`;
      }
      return path;
    } catch {
      return path;
    }
  }

  return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`;
}
