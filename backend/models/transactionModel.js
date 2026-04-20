function getAll(db) {
  return db.prepare(`
    SELECT t.*, c.name as customerName
    FROM transactions t
    LEFT JOIN customers c ON t.customerId = c.id
    ORDER BY t.createdAt DESC
  `).all();
}

function getById(db, id) {
  const transaction = db.prepare(`
    SELECT t.*, c.name as customerName
    FROM transactions t
    LEFT JOIN customers c ON t.customerId = c.id
    WHERE t.id = ?
  `).get(id);

  if (!transaction) return null;

  const items = db.prepare(`
    SELECT ti.*, p.name as productName, p.sku as productSku
    FROM transaction_items ti
    LEFT JOIN products p ON ti.productId = p.id
    WHERE ti.transactionId = ?
  `).all(id);

  return { ...transaction, items };
}

function create(db, data) {
  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO transactions (customerId, subtotal, tax, total, paymentMethod, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(data.customerId || null, data.subtotal, data.tax, data.total, data.paymentMethod, now);

  const transactionId = result.lastInsertRowid;

  const insertItem = db.prepare(`
    INSERT INTO transaction_items (transactionId, productId, quantity, unitPrice, lineTotal)
    VALUES (?, ?, ?, ?, ?)
  `);

  for (const item of data.items) {
    insertItem.run(transactionId, item.productId, item.quantity, item.unitPrice, item.lineTotal);
  }

  if (data.customerId) {
    db.prepare(`
      UPDATE customers SET totalSpent = totalSpent + ?, visitCount = visitCount + 1 WHERE id = ?
    `).run(data.total, data.customerId);
  }

  const updateStock = db.prepare(`
    UPDATE products SET stock = stock - ? WHERE id = ?
  `);

  for (const item of data.items) {
    updateStock.run(item.quantity, item.productId);
  }

  return getById(db, transactionId);
}

function getRecent(db, limit = 10) {
  return db.prepare(`
    SELECT t.*, c.name as customerName
    FROM transactions t
    LEFT JOIN customers c ON t.customerId = c.id
    ORDER BY t.createdAt DESC
    LIMIT ?
  `).all(limit);
}

function getTopProducts(db, limit = 10) {
  return db.prepare(`
    SELECT p.name, p.category, SUM(ti.quantity) as totalSold, SUM(ti.lineTotal) as totalRevenue
    FROM transaction_items ti
    JOIN products p ON ti.productId = p.id
    GROUP BY ti.productId
    ORDER BY totalSold DESC
    LIMIT ?
  `).all(limit);
}

function getDailyRevenue(db) {
  return db.prepare(`
    SELECT DATE(createdAt) as date, COUNT(*) as transactionCount, SUM(total) as dailyTotal
    FROM transactions
    GROUP BY DATE(createdAt)
    ORDER BY date DESC
    LIMIT 30
  `).all();
}

function getTodayStats(db) {
  const today = new Date().toISOString().split('T')[0];
  const result = db.prepare(`
    SELECT COUNT(*) as transactionCount, COALESCE(SUM(total), 0) as totalRevenue, COALESCE(SUM(tax), 0) as totalTax
    FROM transactions
    WHERE DATE(createdAt) = ?
  `).get(today);
  return result;
}

module.exports = { getAll, getById, create, getRecent, getTopProducts, getDailyRevenue, getTodayStats };
