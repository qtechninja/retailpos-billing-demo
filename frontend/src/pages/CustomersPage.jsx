import { useState, useEffect } from 'react';
import { Plus, Search, Mail, Phone, Edit2, DollarSign, ShoppingCart } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/Loading';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

export default function CustomersPage() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showPurchases, setShowPurchases] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = () => {
    api.get('/customers')
      .then((res) => setCustomers(res.data))
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  const filteredCustomers = customers.filter((c) => {
    const term = searchTerm.toLowerCase();
    return c.name.toLowerCase().includes(term) || c.email.toLowerCase().includes(term) || c.phone.includes(term);
  });

  const openCreate = () => {
    setEditingCustomer(null);
    setForm({ name: '', phone: '', email: '' });
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (customer) => {
    setEditingCustomer(customer);
    setForm({ name: customer.name, phone: customer.phone, email: customer.email });
    setErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email format';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() };
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, data);
        addToast('Customer updated');
      } else {
        await api.post('/customers', data);
        addToast('Customer created');
      }
      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const viewPurchases = async (customer) => {
    setSelectedCustomer(customer);
    try {
      const res = await api.get(`/customers/${customer.id}/purchases`);
      setPurchases(res.data);
      setShowPurchases(true);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const formatCurrency = (val) => `$${Number(val || 0).toFixed(2)}`;

  if (loading) {
    return <LoadingSpinner message="Loading customers..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </Button>
      </div>

      <Card>
        <CardBody>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {filteredCustomers.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map((customer) => (
                <Card key={customer.id} className="hover:shadow-md transition-shadow duration-200">
                  <CardBody>
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary-700">
                          {customer.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(customer)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors duration-150"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900">{customer.name}</h3>
                    <div className="mt-3 space-y-2">
                      {customer.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="truncate">{customer.email}</span>
                        </div>
                      )}
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{customer.phone}</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Total Spent</p>
                        <p className="text-sm font-semibold text-gray-900">{formatCurrency(customer.totalSpent)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Visits</p>
                        <p className="text-sm font-semibold text-gray-900">{customer.visitCount}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => viewPurchases(customer)}
                      className="w-full mt-4 btn-secondary text-sm"
                    >
                      <ShoppingCart className="w-4 h-4 mr-1.5" />
                      View Purchase History
                    </button>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState message="No customers found" actionLabel="Add Customer" onAction={openCreate} />
          )}
        </CardBody>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
      >
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            placeholder="e.g., John Smith"
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="e.g., (555) 123-4567"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            placeholder="e.g., john@email.com"
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSave} loading={saving}>
              {editingCustomer ? 'Update' : 'Create'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showPurchases}
        onClose={() => setShowPurchases(false)}
        title={`${selectedCustomer?.name || ''} — Purchase History`}
      >
        {purchases.length ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {purchases.map((txn) => (
              <div key={txn.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500">
                    {new Date(txn.createdAt).toLocaleDateString()}
                  </span>
                  <Badge variant={txn.paymentMethod === 'cash' ? 'success' : 'primary'}>
                    {txn.paymentMethod}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <ShoppingCart className="w-4 h-4" />
                    <span>{txn.items?.length || 0} items</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900">{formatCurrency(txn.total)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No purchases yet" />
        )}
      </Modal>
    </div>
  );
}
