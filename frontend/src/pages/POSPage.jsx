import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Minus, Trash2, Receipt, X } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

export default function POSPage() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [processing, setProcessing] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get('/products'),
      api.get('/customers')
    ])
      .then(([productsRes, customersRes]) => {
        setProducts(productsRes.data);
        setCustomers(customersRes.data);
      })
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  const filteredProducts = products.filter((p) => {
    const term = searchTerm.toLowerCase();
    return p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term);
  });

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          addToast('Not enough stock', 'error');
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, lineTotal: (item.quantity + 1) * item.unitPrice }
            : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, sku: product.sku, quantity: 1, unitPrice: product.price, lineTotal: product.price }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            const product = products.find((p) => p.id === productId);
            if (newQty <= 0) return null;
            if (newQty > product.stock) {
              addToast('Not enough stock', 'error');
              return item;
            }
            return { ...item, quantity: newQty, lineTotal: newQty * item.unitPrice };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.lineTotal, 0);
  const taxRate = 0.08;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (!cart.length) {
      addToast('Cart is empty', 'error');
      return;
    }
    setProcessing(true);
    try {
      const res = await api.post('/transactions', {
        customerId: selectedCustomer?.id || null,
        subtotal: Number(subtotal.toFixed(2)),
        tax: Number(tax.toFixed(2)),
        total: Number(total.toFixed(2)),
        paymentMethod,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: Number(item.lineTotal.toFixed(2))
        }))
      });
      setLastTransaction(res.data);
      setShowReceipt(true);
      setCart([]);
      setSelectedCustomer(null);
      addToast('Transaction completed!');
      const productsRes = await api.get('/products');
      setProducts(productsRes.data);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setProcessing(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  if (loading) {
    return <LoadingSpinner message="Loading POS..." />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">POS Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              className="input-field pl-10"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {filteredProducts.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredProducts.map((product) => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="card hover:shadow-md transition-all duration-200 text-left p-4 cursor-pointer"
                >
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{product.sku}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-semibold text-primary-600">${product.price.toFixed(2)}</span>
                    <Badge variant={product.stock <= product.lowStockThreshold ? 'warning' : 'success'}>
                      {product.stock}
                    </Badge>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <EmptyState message="No products found" />
          )}
        </div>

        <Card className="lg:sticky lg:top-4">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">Cart ({cart.length})</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            {selectedCustomer ? (
              <div className="flex items-center justify-between bg-primary-50 rounded-lg px-3 py-2">
                <span className="text-sm font-medium text-primary-700">{selectedCustomer.name}</span>
                <button onClick={() => setSelectedCustomer(null)} className="text-primary-600 hover:text-primary-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <select
                className="input-field"
                value=""
                onChange={(e) => {
                  const customer = customers.find((c) => c.id === Number(e.target.value));
                  setSelectedCustomer(customer);
                }}
              >
                <option value="">Select customer (optional)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}

            {cart.length ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">${item.unitPrice.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="p-1 rounded hover:bg-gray-100 transition-colors duration-150"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="p-1 rounded hover:bg-gray-100 transition-colors duration-150"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1 rounded hover:bg-red-50 text-red-500 transition-colors duration-150"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold ml-2">${item.lineTotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="Cart is empty" />
            )}

            <div className="space-y-2 pt-2 border-t border-gray-200">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax (8%)</span>
                <span className="font-medium">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                {['cash', 'credit', 'debit'].map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium capitalize transition-colors duration-150 ${
                      paymentMethod === method
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <Button
              className="w-full"
              onClick={handleCheckout}
              loading={processing}
              disabled={!cart.length}
            >
              Complete Sale
            </Button>
          </CardBody>
        </Card>
      </div>

      <Modal isOpen={showReceipt} onClose={() => setShowReceipt(false)} title="Receipt">
        {lastTransaction && (
          <div className="space-y-4">
            <div className="text-center border-b border-gray-200 pb-4">
              <h3 className="text-lg font-bold text-gray-900">RetailPOS</h3>
              <p className="text-sm text-gray-500">Sales Receipt</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(lastTransaction.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="space-y-2">
              {lastTransaction.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.productName || item.name} x{item.quantity}</span>
                  <span className="font-medium">${item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span>${lastTransaction.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax</span>
                <span>${lastTransaction.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${lastTransaction.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Payment</span>
              <Badge variant={lastTransaction.paymentMethod === 'cash' ? 'success' : 'primary'}>
                {lastTransaction.paymentMethod}
              </Badge>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="secondary" className="flex-1" onClick={() => setShowReceipt(false)}>
                Close
              </Button>
              <Button className="flex-1" onClick={printReceipt}>
                <Receipt className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
