import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import api, { getErrorMessage } from '../lib/api';
import useAuth from '../hooks/useAuth';
import { getPlan } from '../lib/plans';
import { formatCurrency } from '../lib/utils';
import FormAlert from '../components/FormAlert';

const STRIPE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
// Created once at module level, as recommended by Stripe
const stripePromise = STRIPE_KEY ? loadStripe(STRIPE_KEY) : null;

const CARD_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: { color: '#ffffff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: '16px', '::placeholder': { color: '#6b7280' } },
    invalid: { color: '#f87171' },
  },
};

function CheckoutForm({ plan }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setProcessing(true);
    setError('');

    try {
      // 1. Server creates a PaymentIntent for the chosen plan
      const { data } = await api.post('/payment/create-payment-intent', { plan: plan.id });

      // 2. Card is charged directly by Stripe (card details never touch our server)
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: { name: name.trim(), email: user?.email },
        },
      });
      if (result.error) throw new Error(result.error.message);

      // 3. Server verifies the payment with Stripe and activates the subscription
      const confirm = await api.post('/payment/confirm', { paymentIntentId: result.paymentIntent.id });
      updateUser(confirm.data.user);
      setDone(true);
      toast.success(`You're now on the ${plan.name} plan!`);
    } catch (err) {
      setError(getErrorMessage(err, 'Payment failed. Please try again.'));
    } finally {
      setProcessing(false);
    }
  };

  if (done) {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400" />
        <h2 className="mt-4 text-2xl font-bold">Payment successful</h2>
        <p className="mt-2 text-gray-400">Your {plan.name} subscription is active. Enjoy the show!</p>
        <button type="button" onClick={() => navigate('/movies')} className="btn-primary mt-6 w-full py-3">Start Watching</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormAlert>{error}</FormAlert>
      <div>
        <label htmlFor="cardholder" className="label">Cardholder name</label>
        <input id="cardholder" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="cc-name" placeholder="Name on card" className="input" />
      </div>
      <div>
        <span className="label">Card details</span>
        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 transition focus-within:border-primary/70">
          <CardElement options={CARD_OPTIONS} />
        </div>
      </div>

      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs leading-relaxed text-sky-200">
        <strong>Test mode:</strong> use card <code className="font-mono">4242 4242 4242 4242</code>, any future expiry date and any CVC.
      </div>

      <button type="submit" disabled={!stripe || processing} className="btn-primary w-full py-3.5 text-base">
        <Lock className="h-4 w-4" />
        {processing ? 'Processing...' : `Pay ${formatCurrency(plan.price)}`}
      </button>
    </form>
  );
}

export default function Payment() {
  const [params] = useSearchParams();
  const plan = getPlan(params.get('plan'));

  if (!plan) return <Navigate to="/subscription" replace />;

  return (
    <div className="mx-auto max-w-5xl px-6 pt-28">
      <Link to="/subscription" className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to plans
      </Link>

      <div className="grid gap-8 md:grid-cols-5">
        <aside className="card h-fit p-8 md:col-span-2">
          <p className="text-sm font-medium uppercase tracking-wider text-gray-400">Order summary</p>
          <h1 className="mt-2 text-3xl font-black">{plan.name} plan</h1>
          <p className="mt-1 text-sm text-gray-400">Billed monthly - cancel anytime</p>
          <ul className="mt-6 space-y-2 border-y border-white/10 py-6 text-sm text-gray-300">
            {plan.features.map((f) => <li key={f}>• {f}</li>)}
          </ul>
          <div className="mt-6 flex items-baseline justify-between">
            <span className="text-gray-400">Total today</span>
            <span className="text-3xl font-black">{formatCurrency(plan.price)}</span>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Secured by Stripe. We never store your card details.
          </p>
        </aside>

        <section className="card p-8 md:col-span-3">
          <h2 className="mb-6 flex items-center gap-2 text-xl font-bold"><CreditCard className="h-5 w-5 text-primary" /> Payment details</h2>
          {stripePromise ? (
            <Elements stripe={stripePromise}>
              <CheckoutForm plan={plan} />
            </Elements>
          ) : (
            <FormAlert>Payments are not configured. Add VITE_STRIPE_PUBLISHABLE_KEY to frontend/.env.local and restart the dev server.</FormAlert>
          )}
        </section>
      </div>
    </div>
  );
}
