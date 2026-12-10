import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Page, H1, Field, Button, ErrorBox } from '../components/ui.jsx';
import { DoseCircle } from '../components/ui.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) { setError('Please enter your email and password.'); return; }
    setBusy(true); setError('');
    try { await login({ email: form.email.trim(), password: form.password }); nav('/home', { replace: true }); }
    catch (err) { setError(err.message); }   // FR-04: one message, does not say which field was wrong
    finally { setBusy(false); }
  };

  return (
    <Page className="pt-10">
      <div className="mb-6 flex gap-3"><DoseCircle n={1} slot="morning" /><DoseCircle n={1} slot="noon" /><DoseCircle n={1} slot="night" /></div>
      <H1>Welcome back</H1>
      <p className="mb-6 mt-1 text-muted">Log in to see today's medicines.</p>
      <form onSubmit={submit} noValidate>
        <Field id="email" label="Email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={set('email')} placeholder="rahim@example.com" />
        <Field id="password" label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set('password')} placeholder="Your password" />
        {error && <ErrorBox message={error} />}
        <Button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
      </form>
      <Link to="/register" className="mt-4 flex min-h-12 items-center justify-center font-bold text-brand">Create a new account</Link>
    </Page>
  );
}
