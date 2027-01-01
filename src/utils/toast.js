/**
 * utils/toast.js
 * Small pop-up message at the bottom of the screen.
 *   toast('Saved')            -> normal
 *   toast('Failed', 'error')  -> red
 *   .catch(fail)              -> shows the error message of a failed request
 */
export const toast = (message, type = 'ok') => {
  const node = document.createElement('div');
  node.className = `toast toast--${type}`;
  node.setAttribute('role', 'status');
  node.textContent = message;
  document.body.append(node);
  setTimeout(() => node.remove(), 4500);
};

export const fail = (error) => toast(error?.message || 'Something went wrong.', 'error');
