export const AUTH_REDIRECT_EVENT = 'auth:redirect-login';

export function dispatchRedirectToLogin() {
  const pathname = window.location.pathname;
  if (pathname !== '/login' && pathname !== '/etablissement-login') {
    window.dispatchEvent(new CustomEvent(AUTH_REDIRECT_EVENT));
  }
}
