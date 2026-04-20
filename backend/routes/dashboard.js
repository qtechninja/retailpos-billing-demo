const express = require('express');
const router = express.Router();
const transactionModel = require('../models/transactionModel');
const productModel = require('../models/productModel');
const customerModel = require('../models/customerModel');

router.get('/stats', (req, res) => {
  try {
    const todayStats = transactionModel.getTodayStats(req.app.locals.db);
    const recentTransactions = transactionModel.getRecent(req.app.locals.db, 5);
    const topProducts = transactionModel.getTopProducts(req.app.locals.db, 5);
    const products = productModel.getAll(req.app.locals.db);
    const customers = customerModel.getAll(req.app.locals.db);

    const lowStockProducts = products.filter(p => p.stock <= p.lowStockThreshold);

    res.json({
      data: {
        today: todayStats,
        recentTransactions,
        topProducts,
        totalProducts: products.length,
        totalCustomers: customers.length,
        lowStockProducts: lowStockProducts.map(p => ({ id: p.id, name: p.name, stock: p.stock, sku: p.sku }))
      }
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;
