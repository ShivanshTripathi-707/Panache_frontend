/**
 * Remembers WHO is signed in (a small profile) so a returning visitor goes straight to the panel.
 * The token itself stays in an httpOnly cookie, out of reach of scripts; the server re-checks it every time.
 */
const key = (role) => `panache:session:${role}`;

export const remember = (role, profile) => { try { localStorage.setItem(key(role), JSON.stringify(profile)); } catch { /* no storage */ } };
export const recall = (role) => { try { return JSON.parse(localStorage.getItem(key(role))); } catch { return null; } };
export const forget = (role) => { try { localStorage.removeItem(key(role)); } catch { /* no storage */ } };
