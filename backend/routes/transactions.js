const express = require('express');
const router = express.Router();
const transactionModel = require('../models/transactionModel');

router.get('/', (req, res) => {
  try {
    const transactions = transactionModel.getAll(req.app.locals.db);
    res.json({ data: transactions });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

router.get('/recent', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const transactions = transactionModel.getRecent(req.app.locals.db, limit);
    res.json({ data: transactions });
  } catch (err) {
    console.error('Error fetching recent transactions:', err);
    res.status(500).json({ error: 'Failed to fetch recent transactions' });
  }
});

router.get('/top-products', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const products = transactionModel.getTopProducts(req.app.locals.db, limit);
    res.json({ data: products });
  } catch (err) {
    console.error('Error fetching top products:', err);
    res.status(500).json({ error: 'Failed to fetch top products' });
  }
});

router.get('/daily-revenue', (req, res) => {
  try {
    const revenue = transactionModel.getDailyRevenue(req.app.locals.db);
    res.json({ data: revenue });
  } catch (err) {
    console.error('Error fetching daily revenue:', err);
    res.status(500).json({ error: 'Failed to fetch daily revenue' });
  }
});

router.get('/today-stats', (req, res) => {
  try {
    const stats = transactionModel.getTodayStats(req.app.locals.db);
    res.json({ data: stats });
  } catch (err) {
    console.error('Error fetching today stats:', err);
    res.status(500).json({ error: 'Failed to fetch today stats' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const transaction = transactionModel.getById(req.app.locals.db, req.params.id);
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    res.json({ data: transaction });
  } catch (err) {
    console.error('Error fetching transaction:', err);
    res.status(500).json({ error: 'Failed to fetch transaction' });
  }
});

router.post('/', (req, res) => {
  try {
    const { customerId, subtotal, tax, total, paymentMethod, items } = req.body;
    if (!subtotal || !tax || !total || !paymentMethod || !items || !items.length) {
      return res.status(400).json({ error: 'Subtotal, tax, total, payment method, and items are required' });
    }
    if (typeof subtotal !== 'number' || typeof tax !== 'number' || typeof total !== 'number') {
      return res.status(400).json({ error: 'Subtotal, tax, and total must be numbers' });
    }
    for (const item of items) {
      if (!item.productId || !item.quantity || !item.unitPrice || !item.lineTotal) {
        return res.status(400).json({ error: 'Each item must have productId, quantity, unitPrice, and lineTotal' });
      }
    }
    const transaction = transactionModel.create(req.app.locals.db, { customerId, subtotal, tax, total, paymentMethod, items });
    res.status(201).json({ data: transaction });
  } catch (err) {
    console.error('Error creating transaction:', err);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

module.exports = router;
