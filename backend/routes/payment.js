const express = require('express');
const Stripe = require('stripe');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { PLANS } = require('../config/plans');

const router = express.Router();

let stripeClient;
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    const err = new Error('Payments are not configured on this server');
    err.statusCode = 503;
    throw err;
  }
  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
};

// Public plan list so the frontend never hard-codes prices
router.get('/plans', (req, res) => {
  res.json(Object.entries(PLANS).map(([id, p]) => ({ id, name: p.name, price: p.amount / 100 })));
});

// Step 1: create a PaymentIntent for the chosen plan (amount decided by the server)
router.post('/create-payment-intent', protect, async (req, res) => {
  const plan = PLANS[req.body.plan];
  if (!plan) return res.status(400).json({ message: 'Invalid plan' });

  const paymentIntent = await getStripe().paymentIntents.create({
    amount: plan.amount,
    currency: 'usd',
    payment_method_types: ['card'],
    metadata: { userId: req.user._id.toString(), plan: req.body.plan },
  });

  res.json({ clientSecret: paymentIntent.client_secret });
});

// Step 2: after the card is charged on the client, verify with Stripe and activate
router.post('/confirm', protect, async (req, res) => {
  const { paymentIntentId } = req.body;
  if (!paymentIntentId) return res.status(400).json({ message: 'paymentIntentId is required' });

  const intent = await getStripe().paymentIntents.retrieve(String(paymentIntentId));

  if (intent.metadata?.userId !== req.user._id.toString()) {
    return res.status(403).json({ message: 'This payment does not belong to your account' });
  }
  if (intent.status !== 'succeeded') {
    return res.status(402).json({ message: `Payment not completed (status: ${intent.status})` });
  }

  const plan = intent.metadata.plan;

  // Idempotent: the same PaymentIntent is only recorded once
  const already = await Transaction.findOne({ paymentIntentId: intent.id });
  if (!already) {
    await Transaction.create({
      user: req.user._id,
      amount: intent.amount_received / 100,
      plan,
      paymentIntentId: intent.id,
    });
  }

  const user = await User.findByIdAndUpdate(req.user._id, { subscribed: true, plan }, { returnDocument: 'after' });
  res.json({ message: 'Subscription activated!', user: user.toPublicJSON() });
});

// Cancel subscription (keeps payment history)
router.post('/cancel', protect, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { subscribed: false, plan: 'none' }, { returnDocument: 'after' });
  res.json({ message: 'Subscription cancelled', user: user.toPublicJSON() });
});

module.exports = router;
