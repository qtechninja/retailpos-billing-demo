const express = require('express');
const router = express.Router();
const customerModel = require('../models/customerModel');

router.get('/', (req, res) => {
  try {
    const customers = customerModel.getAll(req.app.locals.db);
    res.json({ data: customers });
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const customer = customerModel.getById(req.app.locals.db, req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json({ data: customer });
  } catch (err) {
    console.error('Error fetching customer:', err);
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

router.get('/:id/purchases', (req, res) => {
  try {
    const customer = customerModel.getById(req.app.locals.db, req.params.id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const purchases = customerModel.getPurchaseHistory(req.app.locals.db, req.params.id);
    res.json({ data: purchases });
  } catch (err) {
    console.error('Error fetching purchase history:', err);
    res.status(500).json({ error: 'Failed to fetch purchase history' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, phone, email } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    const customer = customerModel.create(req.app.locals.db, { name, phone, email });
    res.status(201).json({ data: customer });
  } catch (err) {
    console.error('Error creating customer:', err);
    res.status(500).json({ error: 'Failed to create customer' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = customerModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Customer not found' });

    const updates = {};
    const { name, phone, email, totalSpent, visitCount } = req.body;
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (totalSpent !== undefined) updates.totalSpent = totalSpent;
    if (visitCount !== undefined) updates.visitCount = visitCount;

    const customer = customerModel.update(req.app.locals.db, req.params.id, updates);
    res.json({ data: customer });
  } catch (err) {
    console.error('Error updating customer:', err);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = customerModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Customer not found' });
    customerModel.delete(req.app.locals.db, req.params.id);
    res.json({ data: { message: 'Customer deleted successfully' } });
  } catch (err) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

module.exports = router;
