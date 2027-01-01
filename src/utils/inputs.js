/**
 * utils/inputs.js
 * Input rules (the backend checks the same rules again).
 */

/** Keeps digits only (and cuts to `max`). Used while typing phone / ERP. */
export const onlyDigits = (value, max = 20) => String(value).replace(/\D/g, '').slice(0, max);

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value).trim());
export const isPhone = (value) => /^[0-9]{10}$/.test(String(value));

export const MSG = {
  email: 'Enter a valid email address (it must contain @).',
  phone: 'Phone number must be exactly 10 digits (numbers only).',
};
