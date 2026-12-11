import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, Crown, Save, ShieldAlert, Trash2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import api, { getErrorMessage } from '../lib/api';
import { getPlan } from '../lib/plans';
import { formatCurrency } from '../lib/utils';
import PasswordInput from '../components/PasswordInput';

export default function UserProfile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user.name, email: user.email, password: '' });
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);

  const plan = user.subscribed ? getPlan(user.plan) : null;
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const dirty = form.name !== user.name || form.email !== user.email || form.password;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: form.name.trim(),
        email: form.email.trim(),
        ...(form.password && { password: form.password }),
      });
      updateUser(data);
      setForm({ name: data.name, email: data.email, password: '' });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const cancelSubscription = async () => {
    if (!window.confirm('Cancel your subscription? You will lose access to premium titles.')) return;
    setBusy(true);
    try {
      const { data } = await api.post('/payment/cancel');
      updateUser(data.user);
      toast.success('Subscription cancelled');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Permanently delete your account? This cannot be undone.')) return;
    setBusy(true);
    try {
      await api.delete('/users/profile');
      logout();
      toast.success('Your account has been deleted');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 pt-28">
      <header className="mb-10 flex items-center gap-5">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-primary to-red-800 text-3xl font-black">
          {user.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tight">{user.name}</h1>
          <p className="text-gray-400">{user.email}</p>
          {user.isAdmin && <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">Administrator</span>}
        </div>
      </header>

      <div className="space-y-6">
        {/* Subscription */}
        <section className="card p-6 md:p-8">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold"><Crown className="h-5 w-5 text-yellow-400" /> Subscription</h2>
          {user.subscribed ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 to-transparent p-5">
              <div>
                <p className="text-2xl font-bold capitalize">{plan?.name || user.plan} plan</p>
                <p className="text-sm text-gray-400">{plan ? `${formatCurrency(plan.price)} / month` : 'Active'} • <span className="text-emerald-400">Active</span></p>
              </div>
              <div className="flex gap-2">
                <Link to="/subscription" className="btn-secondary">Change plan</Link>
                <button type="button" onClick={cancelSubscription} disabled={busy} className="btn-danger">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div>
                <p className="font-semibold">No active subscription</p>
                <p className="text-sm text-gray-400">Subscribe to unlock every movie and series.</p>
              </div>
              <Link to="/subscription" className="btn-primary">Subscribe <ArrowRight className="h-4 w-4" /></Link>
            </div>
          )}
        </section>

        {/* Profile */}
        <section className="card p-6 md:p-8">
          <h2 className="mb-5 text-lg font-bold">Account details</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">Full name</label>
                <input id="name" name="name" required maxLength={60} value={form.name} onChange={onChange} className="input" />
              </div>
              <div>
                <label htmlFor="email" className="label">Email</label>
                <input id="email" name="email" type="email" required value={form.email} onChange={onChange} className="input" />
              </div>
            </div>
            <PasswordInput id="password" name="password" label="New password" autoComplete="new-password" minLength={6} value={form.password} onChange={onChange} placeholder="Leave blank to keep current password" />
            <button type="submit" disabled={saving || !dirty} className="btn-primary">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        </section>

        {/* Danger zone */}
        {!user.isAdmin && (
          <section className="rounded-2xl border border-red-500/30 bg-red-500/[0.04] p-6 md:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-red-400"><ShieldAlert className="h-5 w-5" /> Danger zone</h2>
            <p className="mb-4 mt-1 text-sm text-gray-400">Permanently delete your account and your reviews.</p>
            <button type="button" onClick={deleteAccount} disabled={busy} className="btn-danger">
              <Trash2 className="h-4 w-4" /> Delete my account
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
