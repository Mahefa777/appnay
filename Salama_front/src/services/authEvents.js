export const AUTH_REDIRECT_EVENT = 'auth:redirect-login';

export function dispatchRedirectToLogin() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  if (pathname !== '/login' && pathname !== '/tritor52/login') {
    window.dispatchEvent(new CustomEvent(AUTH_REDIRECT_EVENT));
  }
}
