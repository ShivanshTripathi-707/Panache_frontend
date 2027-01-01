/** A picture with a coloured fallback (shows the first letter while the image is missing). */
export default function Pic({ src, label }) {
  return (
    <div className="pic" data-initial={label?.[0]}>
      <img src={src} alt={label} loading="lazy" decoding="async" onError={(e) => e.currentTarget.remove()} />
    </div>
  );
}
