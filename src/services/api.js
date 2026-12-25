/**
 * services/api.js
 * Every request to the backend goes through api(). Failures are turned into
 * { message, status, ... } so any screen can show something readable.
 */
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

  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;

  const down = [502, 503, 504].includes(response.status);
  throw {
    ...data,
    status: response.status,
    message: data.message || (down ? `The server is not reachable right now. ${HELP}` : response.status >= 500 ? `Server error. ${HELP}` : 'Something went wrong.'),
  };
};
