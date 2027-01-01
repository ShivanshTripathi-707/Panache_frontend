/**
 * services/api.js
 * Every request to the backend goes through api(). Failures are turned into
 * { message, status, ... } so any screen can show something readable.
 */
import { forget } from '../utils/session.js';

const HELP = 'Please try again, or email the student council if it continues.';

export const api = async (path, options = {}) => {
  let response;
  try {
    response = await fetch('/api/v1' + path, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options,
      body: options.body && JSON.stringify(options.body),
    });
  } catch {
    throw { message: `Cannot reach the server. Check your internet connection. ${HELP}` };
  }

  const parsed = await response.json().catch(() => null);
  // a "successful" HTML page (a wrong proxy rule, a captive portal) must not reach the screens as data
  if (response.ok && parsed !== null) return parsed;
  if (response.ok) throw { status: response.status, message: `The server sent an unexpected reply. ${HELP}` };
  const data = parsed && typeof parsed === 'object' ? parsed : {};
  // an ended session is forgotten, so the login page does not bounce straight back
  const role = path.split('/')[1];
  if (response.status === 401 && !path.endsWith('/login') && (role === 'student' || role === 'faculty')) forget(role);

  const down = [502, 503, 504].includes(response.status);
  throw {
    ...data,
    status: response.status,
    message: data.message || (down ? `The server is not reachable right now. ${HELP}` : response.status >= 500 ? `Server error. ${HELP}` : 'Something went wrong.'),
  };
};

export const logout = (role) => api(`/logout?role=${role}`, { method: 'POST' }).finally(() => forget(role));
