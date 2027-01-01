/** Slowly scrolling strip of words (CSS animation, no JavaScript). */
const TEXT = 'Music ✦ Dance ✦ Gaming ✦ Art ✦ Tech ✦ Culture ✦ '.repeat(8);

export default function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{TEXT}</div>
    </div>
  );
}
