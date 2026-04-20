function getAll(db) {
  return db.prepare('SELECT * FROM products ORDER BY name ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

function getBySku(db, sku) {
  return db.prepare('SELECT * FROM products WHERE sku = ?').get(sku);
}

function create(db, data) {
  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO products (name, sku, price, stock, category, lowStockThreshold, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(data.name, data.sku, data.price, data.stock || 0, data.category, data.lowStockThreshold || 10, now, now);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const now = new Date().toISOString();
  const fields = [];
  const values = [];

  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
  if (data.sku !== undefined) { fields.push('sku = ?'); values.push(data.sku); }
  if (data.price !== undefined) { fields.push('price = ?'); values.push(data.price); }
  if (data.stock !== undefined) { fields.push('stock = ?'); values.push(data.stock); }
  if (data.category !== undefined) { fields.push('category = ?'); values.push(data.category); }
  if (data.lowStockThreshold !== undefined) { fields.push('lowStockThreshold = ?'); values.push(data.lowStockThreshold); }

  if (fields.length === 0) return getById(db, id);

  fields.push('updatedAt = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM products WHERE id = ?').run(id);
}

module.exports = { getAll, getById, getBySku, create, update, delete: remove };
