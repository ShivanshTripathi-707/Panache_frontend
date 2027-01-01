/** Live countdown to the first day of the festival. Only this small component re-renders every second. */
import { useEffect, useState } from 'react';

const START = new Date('2027-01-23T09:00:00+05:30');
const UNITS = [['days', 864e5, 1e4], ['hours', 36e5, 24], ['min', 6e4, 60], ['sec', 1e3, 60]];

export default function Countdown() {
  const [left, setLeft] = useState(START - Date.now());

  useEffect(() => {
    const timer = setInterval(() => setLeft(START - Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const value = Math.max(0, left);
  return (
    <div className="countdown">
      {UNITS.map(([label, ms, mod]) => (
        <div className="countdown__box" key={label}>
          <b>{String(Math.floor(value / ms) % mod).padStart(2, '0')}</b>
          {label}
        </div>
      ))}
    </div>
  );
}
