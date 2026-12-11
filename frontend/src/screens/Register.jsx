import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Page, H1, Field, Button, ErrorBox } from '../components/ui.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Please enter a valid email, like name@example.com.';
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      e.password = 'Use at least 8 characters, with letters and numbers.';
    return e;
  };
  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate(); setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true); setServerError('');
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      nav('/profile/times?onboarding=1', { replace: true });   // new user sets morning / noon / night times first
    } catch (err) { setServerError(err.message); } finally { setBusy(false); }
  };

  return (
    <Page className="pt-8">
      <H1>Create your account</H1>
      <p className="mb-5 mt-1 text-muted">It takes one minute.</p>
      <form onSubmit={submit} noValidate>
        <Field id="name" label="Full name" autoComplete="name" value={form.name} onChange={set('name')} placeholder="Rahim Uddin" error={errors.name} />
        <Field id="email" label="Email" type="email" inputMode="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="rahim@example.com" error={errors.email} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="At least 8 characters" hint="Use letters and numbers." error={errors.password} />
        {serverError && <ErrorBox message={serverError} />}
        <Button type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
      </form>
      <Link to="/login" className="mt-4 flex min-h-12 items-center justify-center font-bold text-brand">I already have an account</Link>
    </Page>
  );
}
