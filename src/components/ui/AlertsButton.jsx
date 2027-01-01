import { enablePush } from '../../utils/push.js';
import { toast, fail } from '../../utils/toast.js';

export default function AlertsButton() {
  return <button className="btn btn--ghost btn--sm" onClick={() => enablePush().then(() => toast('Alerts enabled')).catch(fail)}>Enable alerts</button>;
}
