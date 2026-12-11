const express = require('express');
const Enquiry = require('../models/Enquiry');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Public - submit an enquiry
router.post('/', async (req, res) => {
  const { name, email, message } = req.body;
  await Enquiry.create({ name, email, message });
  res.status(201).json({ message: 'Enquiry submitted successfully' });
});

// Admin - list enquiries
router.get('/', protect, admin, async (req, res) => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 });
  res.json(enquiries);
});

// Admin - update status
router.put('/:id', protect, admin, async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { returnDocument: 'after', runValidators: true }
  );
  if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
  res.json(enquiry);
});

// Admin - delete enquiry
router.delete('/:id', protect, admin, async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
  res.json({ message: 'Enquiry deleted' });
});

module.exports = router;
