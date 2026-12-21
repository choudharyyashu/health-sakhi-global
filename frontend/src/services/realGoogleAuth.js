/**
 * Real Google Identity Services (GIS) helper for the separate Real Auth flow.
 * Never simulates or mocks a Google user when VITE_GOOGLE_CLIENT_ID is missing.
 */

export const REAL_GOOGLE_CONFIG = {
  clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
  isConfigured: Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID && import.meta.env.VITE_GOOGLE_CLIENT_ID.length > 10),
};

function loadGisScript() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Google Sign-In is only available in the browser.'));
      return;
    }
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Identity Services.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services.'));
    document.head.appendChild(script);
  });
}

export const realGoogleAuthService = {
  async getCredential() {
    if (!REAL_GOOGLE_CONFIG.isConfigured) {
      return {
        success: false,
        error: 'Google Sign-In is not configured (VITE_GOOGLE_CLIENT_ID missing).',
      };
    }

    try {
      await loadGisScript();
    } catch (err) {
      return {
        success: false,
        error: err?.message || 'Google Sign-In service is unavailable.',
      };
    }

    if (!window.google?.accounts?.id) {
      return {
        success: false,
        error: 'Google Identity Services failed to initialize.',
      };
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (res) => {
        if (!settled) {
          settled = true;
          resolve(res);
        }
      };

      try {
        window.google.accounts.id.initialize({
          client_id: REAL_GOOGLE_CONFIG.clientId,
          callback: (response) => {
            if (response?.credential) {
              finish({ success: true, credential: response.credential });
            } else {
              finish({ success: false, error: 'Google did not return a credential.' });
            }
          },
        });

        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            finish({
              success: false,
              error: 'Google Sign-In prompt was dismissed or blocked by the browser.',
            });
          }
        });
      } catch (err) {
        finish({ success: false, error: err?.message || 'Google Sign-In failed.' });
      }
    });
  },
};
