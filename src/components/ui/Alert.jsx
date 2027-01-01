/** A coloured message box. type: 'error' (default) | 'warn' | 'ok'. */
export default function Alert({ type = 'error', title, children }) {
  const cls = type === 'error' ? 'alert' : `alert alert--${type}`;
  return (
    <div className={cls} role={type === 'error' ? 'alert' : 'status'}>
      {title && <b>{title}</b>}
      {children && <span>{children}</span>}
    </div>
  );
}
