import { useNavigate } from 'react-router-dom';
import { Check, Crown, Sparkles, Star, Zap } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { PLANS } from '../lib/plans';
import { cn, formatCurrency } from '../lib/utils';

const ICONS = { basic: Star, standard: Zap, premium: Crown };

export default function Subscription() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const currentPlan = user?.subscribed ? user.plan : null;

  const choose = (planId) => {
    if (!user) return navigate('/signin', { state: { from: { pathname: '/subscription' } } });
    navigate(`/payment?plan=${planId}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32">
      <header className="mx-auto mb-14 max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-red-300">
          <Sparkles className="h-4 w-4" /> Seasonal offer - up to 25% off
        </span>
        <h1 className="mt-6 text-4xl font-black tracking-tight md:text-6xl">
          {currentPlan ? 'Manage your plan' : 'Choose your plan'}
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          {currentPlan
            ? <>You&apos;re on the <span className="font-semibold capitalize text-white">{currentPlan}</span> plan. Switch any time.</>
            : 'Unlimited movies and series. No ads. Cancel anytime.'}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const Icon = ICONS[plan.id];
          const isCurrent = currentPlan === plan.id;
          const featured = plan.id === 'standard';

          return (
            <div
              key={plan.id}
              className={cn(
                'relative flex flex-col rounded-3xl border p-8 transition duration-300 hover:-translate-y-1',
                isCurrent
                  ? 'border-emerald-500/60 bg-emerald-500/[0.06]'
                  : featured
                    ? 'border-primary/60 bg-gradient-to-b from-primary/15 to-transparent shadow-2xl shadow-primary/10'
                    : 'border-white/10 bg-white/[0.03]'
              )}
            >
              {(isCurrent || plan.badge) && (
                <span className={cn('absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold', isCurrent ? 'bg-emerald-500 text-black' : 'bg-primary')}>
                  {isCurrent ? 'Current Plan' : plan.badge}
                </span>
              )}

              <div className={cn('mb-5 grid h-12 w-12 place-items-center rounded-2xl', featured ? 'bg-primary/20 text-primary' : 'bg-white/10 text-yellow-400')}>
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold">{plan.name}</h2>
              <p className="mt-1 text-sm text-gray-400">{plan.tagline}</p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-black tracking-tight">{formatCurrency(plan.price)}</span>
                <span className="text-gray-400">/mo</span>
              </div>
              {plan.originalPrice && (
                <p className="mt-1 text-sm">
                  <span className="text-gray-500 line-through">{formatCurrency(plan.originalPrice)}</span>{' '}
                  <span className="font-semibold text-emerald-400">Save {Math.round((1 - plan.price / plan.originalPrice) * 100)}%</span>
                </p>
              )}

              <ul className="my-8 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-gray-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => choose(plan.id)}
                className={cn('w-full py-3', featured && !isCurrent ? 'btn-primary' : 'btn-secondary', isCurrent && 'border-emerald-500/40 text-emerald-300')}
              >
                {isCurrent ? 'Active plan' : currentPlan ? `Switch to ${plan.name}` : `Get ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-10 text-center text-sm text-gray-500">
        Payments are processed securely by Stripe. This is a demo project running in Stripe test mode - no real money is charged.
      </p>
    </div>
  );
}
