import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../lib/api';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import FormAlert from '../components/FormAlert';

export default function SignUp() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');

    setLoading(true);
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password);
      toast.success(`Welcome to MovieHub, ${user.name.split(' ')[0]}!`);
      navigate('/subscription', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join MovieHub and start exploring."
      footer={<>Already have an account? <Link to="/signin" className="font-semibold text-white hover:underline">Sign in</Link></>}
    >
      <FormAlert>{error}</FormAlert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" name="name" autoComplete="name" required maxLength={60} value={form.name} onChange={onChange} placeholder="Jane Perera" className="input" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={onChange} placeholder="you@example.com" className="input" />
        </div>
        <PasswordInput id="password" name="password" label="Password" autoComplete="new-password" required minLength={6} value={form.password} onChange={onChange} placeholder="At least 6 characters" />
        <PasswordInput id="confirm" name="confirm" label="Confirm password" autoComplete="new-password" required minLength={6} value={form.confirm} onChange={onChange} placeholder="Repeat your password" />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
    </AuthLayout>
  );
}
