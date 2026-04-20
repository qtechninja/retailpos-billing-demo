# MVP Plan: RetailPOS Billing Demo

## Description
A streamlined retail billing MVP demonstrating POS checkout, inventory tracking, customer management, and sales analytics.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3, SQL Server compatible)
- **testing**: Playwright

## Features
1. Quick POS Checkout — barcode/SKU lookup, cart management, tax calculation, and printable receipt generation
2. Inventory Management — product catalog with stock tracking, low-stock alerts, and quick add/edit forms
3. Customer Tracking — customer profiles with purchase history and running balance
4. Sales Dashboard — daily revenue totals, top-selling products, and recent transaction feed
5. SQL Server Ready Architecture — clean data layer designed for seamless migration to Microsoft SQL Server

## Pages
- Dashboard
- POS Checkout
- Inventory
- Customers

## API Endpoints
- GET /api/products
- POST /api/products
- PUT /api/products/:id
- GET /api/transactions
- POST /api/transactions
- GET /api/customers
- POST /api/customers
- GET /api/dashboard/stats

## Data Models
### Product
Fields: id, name, sku, price, stock, category, lowStockThreshold, createdAt, updatedAt

### Customer
Fields: id, name, phone, email, totalSpent, visitCount, createdAt

### Transaction
Fields: id, customerId, subtotal, tax, total, paymentMethod, items, createdAt

### TransactionItem
Fields: id, transactionId, productId, quantity, unitPrice, lineTotal
