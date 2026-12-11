// Single source of truth for subscription pricing (amounts in cents)
const PLANS = {
  basic: { name: 'Basic', amount: 499 },
  standard: { name: 'Standard', amount: 999 },
  premium: { name: 'Premium', amount: 1499 },
};

module.exports = { PLANS };
