import { apiUrl } from '../../config/api';
import { getRealAuthToken } from '../../context/RealAuthContext';

const MESSAGES = {
  governance_migration_pending: 'This feature needs a one-time database update, which has not been done yet.',
};

/** Calls the admin API and returns its answer, or throws an Error with a readable message and the status. */
export async function adminRequest(path, { method = 'GET', body } = {}) {
  const token = getRealAuthToken() || sessionStorage.getItem('globalhealth_auth_token');
  const res = await fetch(apiUrl(path), {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    const error = new Error(MESSAGES[data.error] || data.error || `The server answered with an error (${res.status}).`);
    error.status = res.status;
    throw error;
  }
  return data;
}
