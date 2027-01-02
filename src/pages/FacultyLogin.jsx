/** Faculty login. There is no sign-up: faculty are added by the admin or through the Google Form. */
import { Navigate, useNavigate } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm.jsx';
import { remember, recall } from '../utils/session.js';
import './PagesStyles/FacultyLogin.css';

export default function FacultyLogin() {
  const navigate = useNavigate();
  if (recall('faculty')) return <Navigate to="/faculty/dashboard" replace />;
  return (
    <section className="page page--center faculty-login-page">
      <div className="faculty-login-card">
        <LoginForm
          title="Faculty login" path="/faculty/login"
          onDone={(profile) => { remember('faculty', profile); navigate('/faculty/dashboard'); }}
          fields={[{ name: 'email', label: 'College email ID', kind: 'email' }, { name: 'password', label: 'Password', kind: 'password' }]}
        />
        <p className="muted small faculty-login-note">
          Accounts are created by the admin. You can be logged in on one device at a time.
        </p>
      </div>
    </section>
  );
}