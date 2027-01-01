/**
 * Faculty dashboard: Events, Students, Deleted, Replacement (only when the admin opens it) and Terms.
 * A new Terms & Conditions version blocks everything until it is accepted (the server enforces this too).
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { toast, fail } from '../utils/toast.js';
import { remember, forget } from '../utils/session.js';
import Tabs from '../components/ui/Tabs.jsx';
import Alert from '../components/ui/Alert.jsx';
import Modal from '../components/ui/Modal.jsx';
import EventBoard from '../components/faculty/EventBoard.jsx';
import EventRegistration from '../components/faculty/EventRegistration.jsx';
import StudentsTab from '../components/faculty/StudentsTab.jsx';
import DeletedTab from '../components/faculty/DeletedTab.jsx';
import ReplacementTab from '../components/faculty/ReplacementTab.jsx';

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [me, setMe] = useState();
  const [data, setData] = useState();
  const [tab, setTab] = useState('events');
  const [selectedId, setSelectedId] = useState(null);

  const onError = (e) => {
    if (e.code === 'TERMS') return load();   // a new version was published while this page was open
    toast(e.message || 'Please log in again.', 'error');
    if (e.status === 401 || e.status === 403) {
      forget('faculty');                     // otherwise the login page would send us straight back
      navigate('/faculty/login');
    }
  };
  const loadEvents = () => api('/faculty/events').then(setData).catch(onError);
  const load = () => api('/faculty/me').then((profile) => {
    setMe(profile);
    remember('faculty', { name: profile.name });
    if (!profile.mustAccept) loadEvents();
  }).catch(onError);

  useEffect(() => { load(); }, []);

  const leave = () => logout('faculty').then(() => navigate('/faculty/login'));

  if (!me) return <div className="page">Loading…</div>;
  if (me.mustAccept) {
    const accept = () => api('/faculty/terms/accept', { method: 'POST', body: { version: me.termsVersion } }).then(load).catch((e) => { fail(e); load(); });
    return (
      <Modal title="Terms & Conditions">
        <p className="terms">{me.termsText}</p>
        <div className="row">
          <button className="btn" onClick={accept}>I accept</button>
          <button className="btn btn--ghost" onClick={leave}>Logout</button>
        </div>
      </Modal>
    );
  }
  if (!data) return <div className="page">Loading…</div>;

  const selected = data.events.find((e) => e._id === selectedId);
  const tabs = [
    { key: 'events', label: 'Events' }, { key: 'students', label: 'Students' }, { key: 'deleted', label: 'Deleted' },
    ...(data.replacementOpen ? [{ key: 'replacement', label: 'Replacement' }] : []),
    ...(me.termsVersion ? [{ key: 'terms', label: 'Terms & Conditions' }] : []),
  ];

  return (
    <section className="page">
      <div className="row">
        <div><h1>{data.name}</h1><p className="muted">{data.department}</p></div>
        <button className="btn btn--ghost" onClick={leave}>Logout</button>
      </div>

      <p className="muted small">
        Add only students of your own department.{' '}
        {data.allowSameCategory
          ? `A student can play in up to ${data.maxCategories} events (they may all be from the same category).`
          : `A student can play in up to ${data.maxCategories} categories, one event per category.`}
        {' '}Special events are extra and do not count.
      </p>
      {!data.registrationOpen && <Alert type="warn" title="Registration is currently closed.">{data.editableOpen ? 'Editing is open: only removed students can be added to another event.' : 'Students cannot be added.'}</Alert>}
      {data.editableOpen && <Alert type="ok" title="The editable window is open.">You can edit students and remove them from events.</Alert>}

      <Tabs tabs={tabs} active={tab} onChange={setTab}>
        {tab === 'events' && (
          <>
            <EventBoard events={data.events} selectedId={selectedId} onSelect={setSelectedId} />
            {selected
              ? <EventRegistration event={selected} faculty={data} onChanged={loadEvents} />
              : <p className="muted">Select an event above to add students.</p>}
          </>
        )}
        {tab === 'students' && <StudentsTab editable={data.editableOpen} onChanged={loadEvents} />}
        {tab === 'deleted' && <DeletedTab />}
        {tab === 'replacement' && data.replacementOpen && <ReplacementTab events={data.events} />}
        {tab === 'terms' && <div className="card"><p className="terms">{me.termsText}</p></div>}
      </Tabs>
    </section>
  );
}
