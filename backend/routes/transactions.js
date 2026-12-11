const express = require('express');
const Transaction = require('../models/Transaction');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, admin, async (req, res) => {
  const transactions = await Transaction.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(transactions);
});

router.delete('/', protect, admin, async (req, res) => {
  await Transaction.deleteMany({});
  res.json({ message: 'All transactions deleted' });
});

module.exports = router;
