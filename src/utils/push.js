import { api } from '../services/api.js';

const toBytes = (base64) => {
  const text = atob((base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
};

/** Asks permission and registers this browser for push messages. Call from a button click. */
export const enablePush = async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('This browser does not support notifications.');
  const { publicKey } = await api('/public/notifications');
  if (!publicKey) throw new Error('Notifications are not set up on the server yet.');
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked in your browser settings.');

  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(publicKey) });
  await api('/public/push/subscribe', { method: 'POST', body: subscription.toJSON() });
};

/**
 * Alerts switched on before logging in belong to nobody, so no event reminder would reach them.
 * Called on the student dashboard: re-sends an existing subscription so it is linked to the student.
 */
export const linkPush = async () => {
  if (!('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) await api('/public/push/subscribe', { method: 'POST', body: subscription.toJSON() });
};
