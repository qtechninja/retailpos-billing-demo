function seedData(db) {
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (productCount > 0) return;

  const products = [
    { name: 'Organic Whole Milk 1L', sku: 'MLK-001', price: 4.99, stock: 45, category: 'Dairy', lowStockThreshold: 10 },
    { name: 'Sourdough Bread Loaf', sku: 'BRD-001', price: 5.49, stock: 28, category: 'Bakery', lowStockThreshold: 8 },
    { name: 'Free Range Eggs (12pk)', sku: 'EGG-001', price: 6.99, stock: 32, category: 'Dairy', lowStockThreshold: 10 },
    { name: 'Banana Bunch (1lb)', sku: 'FRU-001', price: 1.29, stock: 60, category: 'Produce', lowStockThreshold: 15 },
    { name: 'Chicken Breast (1lb)', sku: 'MET-001', price: 8.99, stock: 22, category: 'Meat', lowStockThreshold: 8 },
    { name: 'Cheddar Cheese Block', sku: 'CHS-001', price: 7.49, stock: 18, category: 'Dairy', lowStockThreshold: 5 },
    { name: 'Roma Tomatoes (1lb)', sku: 'VEG-001', price: 2.49, stock: 40, category: 'Produce', lowStockThreshold: 12 },
    { name: 'Orange Juice 64oz', sku: 'JUC-001', price: 4.79, stock: 25, category: 'Beverages', lowStockThreshold: 8 },
    { name: 'Pasta Penne 16oz', sku: 'PST-001', price: 2.99, stock: 50, category: 'Pantry', lowStockThreshold: 15 },
    { name: 'Olive Oil Extra Virgin', sku: 'OIL-001', price: 9.99, stock: 15, category: 'Pantry', lowStockThreshold: 5 },
    { name: 'Greek Yogurt 32oz', sku: 'YGT-001', price: 5.99, stock: 20, category: 'Dairy', lowStockThreshold: 6 },
    { name: 'Avocado (each)', sku: 'FRU-002', price: 1.99, stock: 35, category: 'Produce', lowStockThreshold: 10 },
    { name: 'Ground Coffee 12oz', sku: 'COF-001', price: 11.99, stock: 12, category: 'Beverages', lowStockThreshold: 5 },
    { name: 'Butter Unsalted 1lb', sku: 'BTR-001', price: 4.49, stock: 8, category: 'Dairy', lowStockThreshold: 10 },
    { name: 'Sparkling Water 6pk', sku: 'WTR-001', price: 3.99, stock: 55, category: 'Beverages', lowStockThreshold: 12 }
  ];

  const insertProduct = db.prepare(`
    INSERT INTO products (name, sku, price, stock, category, lowStockThreshold)
    VALUES (@name, @sku, @price, @stock, @category, @lowStockThreshold)
  `);

  const insertManyProducts = db.transaction((items) => {
    for (const item of items) insertProduct.run(item);
  });
  insertManyProducts(products);

  const customers = [
    { name: 'Sarah Johnson', phone: '(555) 234-5678', email: 'sarah.j@email.com', totalSpent: 342.56, visitCount: 12 },
    { name: 'Michael Chen', phone: '(555) 876-5432', email: 'mchen@email.com', totalSpent: 189.23, visitCount: 7 },
    { name: 'Emily Rodriguez', phone: '(555) 345-6789', email: 'emily.r@email.com', totalSpent: 567.89, visitCount: 18 },
    { name: 'David Thompson', phone: '(555) 456-7890', email: 'dthompson@email.com', totalSpent: 98.45, visitCount: 4 },
    { name: 'Lisa Park', phone: '(555) 567-8901', email: 'lpark@email.com', totalSpent: 423.12, visitCount: 15 },
    { name: 'James Wilson', phone: '(555) 678-9012', email: 'jwilson@email.com', totalSpent: 276.34, visitCount: 9 },
    { name: 'Maria Garcia', phone: '(555) 789-0123', email: 'mgarcia@email.com', totalSpent: 612.78, visitCount: 22 },
    { name: 'Robert Kim', phone: '(555) 890-1234', email: 'rkim@email.com', totalSpent: 145.67, visitCount: 5 }
  ];

  const insertCustomer = db.prepare(`
    INSERT INTO customers (name, phone, email, totalSpent, visitCount)
    VALUES (@name, @phone, @email, @totalSpent, @visitCount)
  `);

  const insertManyCustomers = db.transaction((items) => {
    for (const item of items) insertCustomer.run(item);
  });
  insertManyCustomers(customers);

  const now = new Date();
  const transactions = [
    {
      customerId: 3,
      subtotal: 45.67,
      tax: 3.65,
      total: 49.32,
      paymentMethod: 'credit',
      createdAt: new Date(now - 3600000).toISOString(),
      items: [
        { productId: 1, quantity: 2, unitPrice: 4.99, lineTotal: 9.98 },
        { productId: 2, quantity: 1, unitPrice: 5.49, lineTotal: 5.49 },
        { productId: 5, quantity: 2, unitPrice: 8.99, lineTotal: 17.98 },
        { productId: 8, quantity: 1, unitPrice: 4.79, lineTotal: 4.79 },
        { productId: 10, quantity: 1, unitPrice: 9.99, lineTotal: 9.99 }
      ]
    },
    {
      customerId: 1,
      subtotal: 23.45,
      tax: 1.88,
      total: 25.33,
      paymentMethod: 'cash',
      createdAt: new Date(now - 7200000).toISOString(),
      items: [
        { productId: 4, quantity: 3, unitPrice: 1.29, lineTotal: 3.87 },
        { productId: 7, quantity: 2, unitPrice: 2.49, lineTotal: 4.98 },
        { productId: 12, quantity: 4, unitPrice: 1.99, lineTotal: 7.96 },
        { productId: 3, quantity: 1, unitPrice: 6.99, lineTotal: 6.99 }
      ]
    },
    {
      customerId: 7,
      subtotal: 67.89,
      tax: 5.43,
      total: 73.32,
      paymentMethod: 'debit',
      createdAt: new Date(now - 10800000).toISOString(),
      items: [
        { productId: 13, quantity: 2, unitPrice: 11.99, lineTotal: 23.98 },
        { productId: 9, quantity: 3, unitPrice: 2.99, lineTotal: 8.97 },
        { productId: 11, quantity: 2, unitPrice: 5.99, lineTotal: 11.98 },
        { productId: 14, quantity: 2, unitPrice: 4.49, lineTotal: 8.98 },
        { productId: 6, quantity: 2, unitPrice: 7.49, lineTotal: 14.98 }
      ]
    },
    {
      customerId: 5,
      subtotal: 15.76,
      tax: 1.26,
      total: 17.02,
      paymentMethod: 'credit',
      createdAt: new Date(now - 14400000).toISOString(),
      items: [
        { productId: 15, quantity: 2, unitPrice: 3.99, lineTotal: 7.98 },
        { productId: 4, quantity: 2, unitPrice: 1.29, lineTotal: 2.58 },
        { productId: 8, quantity: 1, unitPrice: 4.79, lineTotal: 4.79 }
      ]
    },
    {
      customerId: null,
      subtotal: 32.45,
      tax: 2.60,
      total: 35.05,
      paymentMethod: 'cash',
      createdAt: new Date(now - 18000000).toISOString(),
      items: [
        { productId: 2, quantity: 2, unitPrice: 5.49, lineTotal: 10.98 },
        { productId: 1, quantity: 3, unitPrice: 4.99, lineTotal: 14.97 },
        { productId: 7, quantity: 1, unitPrice: 2.49, lineTotal: 2.49 },
        { productId: 12, quantity: 2, unitPrice: 1.99, lineTotal: 3.98 }
      ]
    }
  ];

  const insertTransaction = db.prepare(`
    INSERT INTO transactions (customerId, subtotal, tax, total, paymentMethod, createdAt)
    VALUES (@customerId, @subtotal, @tax, @total, @paymentMethod, @createdAt)
  `);

  const insertTransactionItem = db.prepare(`
    INSERT INTO transaction_items (transactionId, productId, quantity, unitPrice, lineTotal)
    VALUES (@transactionId, @productId, @quantity, @unitPrice, @lineTotal)
  `);

  const insertAll = db.transaction((txns) => {
    for (const txn of txns) {
      const result = insertTransaction.run({
        customerId: txn.customerId,
        subtotal: txn.subtotal,
        tax: txn.tax,
        total: txn.total,
        paymentMethod: txn.paymentMethod,
        createdAt: txn.createdAt
      });

      for (const item of txn.items) {
        insertTransactionItem.run({
          transactionId: result.lastInsertRowid,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal
        });
      }
    }
  });
  insertAll(transactions);
}

module.exports = { seedData };
