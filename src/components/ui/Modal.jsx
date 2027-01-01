/** A blocking dialog: no close button and no click-outside. */
export default function Modal({ title, children }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="card modal__box"><h2>{title}</h2>{children}</div>
    </div>
  );
}
