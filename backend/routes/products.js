const express = require('express');
const router = express.Router();
const productModel = require('../models/productModel');

router.get('/', (req, res) => {
  try {
    const products = productModel.getAll(req.app.locals.db);
    res.json({ data: products });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const product = productModel.getById(req.app.locals.db, req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ data: product });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, sku, price, stock, category, lowStockThreshold } = req.body;
    if (!name || !sku || price === undefined || !category) {
      return res.status(400).json({ error: 'Name, SKU, price, and category are required' });
    }
    if (typeof price !== 'number' || price < 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }
    const product = productModel.create(req.app.locals.db, { name, sku, price, stock, category, lowStockThreshold });
    res.status(201).json({ data: product });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A product with this SKU already exists' });
    }
    console.error('Error creating product:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const existing = productModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found' });

    const updates = {};
    const { name, sku, price, stock, category, lowStockThreshold } = req.body;
    if (name !== undefined) updates.name = name;
    if (sku !== undefined) updates.sku = sku;
    if (price !== undefined) {
      if (typeof price !== 'number' || price < 0) {
        return res.status(400).json({ error: 'Price must be a positive number' });
      }
      updates.price = price;
    }
    if (stock !== undefined) updates.stock = stock;
    if (category !== undefined) updates.category = category;
    if (lowStockThreshold !== undefined) updates.lowStockThreshold = lowStockThreshold;

    const product = productModel.update(req.app.locals.db, req.params.id, updates);
    res.json({ data: product });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A product with this SKU already exists' });
    }
    console.error('Error updating product:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = productModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Product not found' });
    productModel.delete(req.app.locals.db, req.params.id);
    res.json({ data: { message: 'Product deleted successfully' } });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;
