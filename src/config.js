/**
 * config.js
 * Admin, team and leaderboard-panel addresses are intentionally hard to guess and are never linked
 * from public pages. Change them here, or with VITE_ADMIN_BASE / VITE_TEAM_BASE / VITE_LB_BASE.
 */
export const ADMIN = import.meta.env.VITE_ADMIN_BASE || '/vgu/panache/admin';
export const TEAM = import.meta.env.VITE_TEAM_BASE || '/vgu/panache/team';
export const LB = import.meta.env.VITE_LB_BASE || '/vgu/panache/leaderboard';

export const ATTENDANCE = import.meta.env.VITE_ATTENDANCE_BASE || '/attendance-panel';

export const MONITOR = import.meta.env.VITE_MONITOR_BASE || '/monitor-panel';

export const CATEGORIES = ['Panache', 'Pratistha', 'Pragati'];
