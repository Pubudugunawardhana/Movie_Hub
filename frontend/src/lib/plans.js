// Display data for subscription plans. Prices must match backend/config/plans.js
// (the server always decides the amount that is actually charged).
export const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: 4.99,
    tagline: 'Great for casual viewers',
    features: ['Access to the full movie library', 'HD streaming', '1 screen at a time', 'Email support'],
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 9.99,
    originalPrice: 12.99,
    badge: 'Most Popular',
    tagline: 'Best for couples & families',
    features: ['All movies & series', 'Full HD + 4K streaming', '2 screens at a time', 'Priority support'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 14.99,
    originalPrice: 19.99,
    badge: 'Best Value',
    tagline: 'The ultimate experience',
    features: ['Everything in Standard', '4K Ultra HD', '4 screens at a time', 'Early access to new releases', '24/7 dedicated support'],
  },
];

export const getPlan = (id) => PLANS.find((p) => p.id === id);
