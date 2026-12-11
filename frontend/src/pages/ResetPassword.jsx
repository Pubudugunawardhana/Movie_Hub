import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api, { getErrorMessage } from '../lib/api';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import FormAlert from '../components/FormAlert';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setError('Passwords do not match');

    setLoading(true);
    setError('');
    try {
      const { data } = await api.put(`/auth/reset-password/${encodeURIComponent(token)}`, { password });
      toast.success(data.message);
      navigate('/signin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Your new password must be at least 6 characters."
      footer={<Link to="/forgot-password" className="hover:text-white">Link expired? Request a new one</Link>}
    >
      <FormAlert>{error}</FormAlert>
      <form onSubmit={handleSubmit} className="space-y-4">
        <PasswordInput id="password" label="New password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        <PasswordInput id="confirm" label="Confirm new password" autoComplete="new-password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </AuthLayout>
  );
}
