/** Login for a panel that accepts a permitted faculty (college email) or the fixed panel ID. */
import { useState } from 'react';
import LoginForm from '../forms/LoginForm.jsx';
import Tabs from '../ui/Tabs.jsx';

export default function PanelLogin({ title, path, onDone }) {
  const [mode, setMode] = useState('id');
  return (
    <section className="page page--center">
      <Tabs tabs={[{ key: 'id', label: 'Panel ID' }, { key: 'email', label: 'College email' }]} active={mode} onChange={setMode}>
        <LoginForm key={mode} title={title} path={path} onDone={onDone}
          fields={[
            mode === 'email' ? { name: 'email', label: 'College email ID', kind: 'email' } : { name: 'id', label: 'Panel ID', kind: 'text' },
            { name: 'password', label: 'Password', kind: 'password' },
          ]} />
      </Tabs>
    </section>
  );
}
