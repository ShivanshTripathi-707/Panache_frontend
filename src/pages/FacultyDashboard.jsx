/**
 * Faculty dashboard.
 *  Events tab   : 3 categories side by side -> pick an event -> add students as per the seats
 *  Students tab : the department's students (edit name, remove from an event)
 *  Deleted tab  : removed students
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { toast } from '../utils/toast.js';
import Tabs from '../components/ui/Tabs.jsx';
import Alert from '../components/ui/Alert.jsx';
import EventBoard from '../components/faculty/EventBoard.jsx';
import EventRegistration from '../components/faculty/EventRegistration.jsx';
import StudentsTab from '../components/faculty/StudentsTab.jsx';
import DeletedTab from '../components/faculty/DeletedTab.jsx';

const TABS = [{ key: 'events', label: 'Events' }, { key: 'students', label: 'Students' }, { key: 'deleted', label: 'Deleted' }];

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState();
  const [tab, setTab] = useState('events');
  const [selectedId, setSelectedId] = useState(null);

  const loadEvents = () =>
    api('/faculty/events').then(setData).catch((e) => {
      toast(e.message || 'Please log in again.', 'error');
      navigate('/faculty/login');
    });

  useEffect(() => { loadEvents(); }, []);

  if (!data) return <div className="page">Loading…</div>;

  const selected = data.events.find((e) => e._id === selectedId);

  return (
    <section className="page">
      <div className="row">
        <div><h1>{data.name}</h1><p className="muted">{data.department}</p></div>
        <button className="btn btn--ghost" onClick={() => api('/logout', { method: 'POST' }).then(() => navigate('/faculty/login'))}>Logout</button>
      </div>

      <p className="muted small">
        Add only students of your own department.{' '}
        {data.allowSameCategory
          ? `A student can play in up to ${data.maxCategories} events (they may all be from the same category).`
          : `A student can play in up to ${data.maxCategories} categories, one event per category.`}
        {' '}Special events are extra and do not count.
      </p>
      {!data.registrationOpen && <Alert type="warn" title="Registration is currently closed.">Students cannot be added until the admin opens registration again.</Alert>}

      <Tabs tabs={TABS} active={tab} onChange={setTab}>
        {tab === 'events' && (
          <>
            <EventBoard events={data.events} selectedId={selectedId} onSelect={setSelectedId} />
            {selected
              ? <EventRegistration event={selected} faculty={data} onChanged={loadEvents} />
              : <p className="muted">Select an event above to add students.</p>}
          </>
        )}
        {tab === 'students' && <StudentsTab onChanged={loadEvents} />}
        {tab === 'deleted' && <DeletedTab />}
      </Tabs>
    </section>
  );
}
