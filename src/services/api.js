const HELP = 'Please try again, or email the student council if it continues.';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const api = async (path, options = {}) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE}/api/v1${normalizedPath}`;

  let response;
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
      body: options.body != null && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
    });
  } catch {
    throw { message: `Cannot reach the server. Check your internet connection. ${HELP}` };
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw {
      status: response.status,
      message: `Backend returned non-JSON response (likely missing VITE_API_URL or backend offline). ${HELP}`,
    };
  }

  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;

  const down = [502, 503, 504].includes(response.status);
  throw {
    ...data,
    status: response.status,
    message:
      data.message ||
      (down ? `The server is not reachable right now. ${HELP}` : response.status >= 500 ? `Server error. ${HELP}` : 'Something went wrong.'),
  };
};