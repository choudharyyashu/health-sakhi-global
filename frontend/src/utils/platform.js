const TWA_SESSION_KEY = 'healthsakhi_twa_mode';

/**
 * Detects whether the app is running inside the installed Android TWA / standalone PWA shell.
 * Keeps browser web views unchanged while allowing mobile-app-only UI refinements.
 */
export function isTwaApp() {
  if (typeof window === 'undefined') return false;

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('source') === 'twa') {
      window.sessionStorage.setItem(TWA_SESSION_KEY, '1');
      return true;
    }

    if (window.sessionStorage.getItem(TWA_SESSION_KEY) === '1') {
      return true;
    }
  } catch {
    // Ignore storage/URL access errors in restricted contexts
  }

  try {
    if (window.matchMedia?.('(display-mode: standalone)')?.matches) {
      return true;
    }
  } catch {
    // Ignore matchMedia errors
  }

  try {
    if (document.referrer?.startsWith('android-app://')) {
      return true;
    }
  } catch {
    // Ignore referrer errors
  }

  return window.navigator?.standalone === true;
}
