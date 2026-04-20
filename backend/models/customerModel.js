function getAll(db) {
  return db.prepare('SELECT * FROM customers ORDER BY name ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
}

function create(db, data) {
  const now = new Date().toISOString();
  const result = db.prepare(`
    INSERT INTO customers (name, phone, email, totalSpent, visitCount, createdAt)
    VALUES (?, ?, ?, 0, 0, ?)
  `).run(data.name, data.phone || '', data.email || '', now);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, data) {
  const fields = [];
  const values = [];

  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name); }
  if (data.phone !== undefined) { fields.push('phone = ?'); values.push(data.phone); }
  if (data.email !== undefined) { fields.push('email = ?'); values.push(data.email); }
  if (data.totalSpent !== undefined) { fields.push('totalSpent = ?'); values.push(data.totalSpent); }
  if (data.visitCount !== undefined) { fields.push('visitCount = ?'); values.push(data.visitCount); }

  if (fields.length === 0) return getById(db, id);

  values.push(id);
  db.prepare(`UPDATE customers SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM customers WHERE id = ?').run(id);
}

function addSpent(db, id, amount) {
  db.prepare(`
    UPDATE customers SET totalSpent = totalSpent + ?, visitCount = visitCount + 1 WHERE id = ?
  `).run(amount, id);
}

function getPurchaseHistory(db, customerId) {
  return db.prepare(`
    SELECT t.*, c.name as customerName
    FROM transactions t
    LEFT JOIN customers c ON t.customerId = c.id
    WHERE t.customerId = ?
    ORDER BY t.createdAt DESC
  `).all(customerId);
}

module.exports = { getAll, getById, create, update, delete: remove, addSpent, getPurchaseHistory };
