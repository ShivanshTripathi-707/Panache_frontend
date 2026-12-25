/** Faculty login. There is no sign-up: faculty are added by the admin or through the Google Form. */
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm.jsx';

export default function FacultyLogin() {
  const navigate = useNavigate();
  return (
    <section className="page page--center">
      <LoginForm
        title="Faculty login" path="/faculty/login" onDone={() => navigate('/faculty/dashboard')}
        fields={[{ name: 'email', label: 'College email ID', kind: 'email' }, { name: 'password', label: 'Password', kind: 'password' }]}
      />
      <p className="muted small">Accounts are created by the admin. Trouble logging in? Email the student council.</p>
    </section>
  );
}
