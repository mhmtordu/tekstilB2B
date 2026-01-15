import React, { useState, useEffect } from 'react';
import { orderAPI, customerAPI, productAPI } from '../services/api';
import { Search, Plus, Eye, Trash2, Calendar, Package, DollarSign, X } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [orderForm, setOrderForm] = useState({
    customer_id: '',
    order_date: new Date().toISOString().split('T')[0],
    delivery_date: '',
    notes: ''
  });

  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchOrders();
    fetchStats();
    fetchCustomers();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      const orderData = response.data.data || response.data || [];
      setOrders(orderData);
      setFilteredOrders(orderData);
    } catch (error) {
      console.error('Siparişler yüklenemedi:', error);
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await orderAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('İstatistikler yüklenemedi:', error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customerAPI.getAll();
      const customerData = response.data.data || response.data || [];
      setCustomers(customerData.filter(c => c.is_active));
    } catch (error) {
      console.error('Müşteriler yüklenemedi:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      const productData = response.data.data || response.data || [];
      setProducts(productData.filter(p => p.is_active));
    } catch (error) {
      console.error('Ürünler yüklenemedi:', error);
    }
  };

  useEffect(() => {
    let filtered = orders;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(o => o.status === filterStatus);
    }

    if (searchTerm) {
      filtered = filtered.filter(o =>
        o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [searchTerm, filterStatus, orders]);

  const addToCart = () => {
    if (!selectedProduct || quantity <= 0) {
      alert('Lütfen ürün ve miktar seçin!');
      return;
    }

    const product = products.find(p => p.id === parseInt(selectedProduct));
    if (!product) return;

    const existingIndex = cart.findIndex(item => item.product_id === product.id);

    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, {
        product_id: product.id,
        product_name: product.product_name,
        quantity: quantity,
        unit_price: parseFloat(product.sale_price),
        vat_rate: product.vat_rate
      }]);
    }

    setSelectedProduct('');
    setQuantity(1);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let vatAmount = 0;

    cart.forEach(item => {
      const itemSubtotal = item.quantity * item.unit_price;
      const itemVat = itemSubtotal * (item.vat_rate / 100);
      subtotal += itemSubtotal;
      vatAmount += itemVat;
    });

    return {
      subtotal: subtotal.toFixed(2),
      vatAmount: vatAmount.toFixed(2),
      total: (subtotal + vatAmount).toFixed(2)
    };
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();

    if (!orderForm.customer_id) {
      alert('Lütfen müşteri seçin!');
      return;
    }

    if (cart.length === 0) {
      alert('Lütfen en az 1 ürün ekleyin!');
      return;
    }

    try {
      setIsSubmitting(true);

      await orderAPI.create({
        customer_id: parseInt(orderForm.customer_id),
        order_date: orderForm.order_date,
        delivery_date: orderForm.delivery_date || null,
        items: cart,
        notes: orderForm.notes
      });

      alert('✅ Sipariş başarıyla oluşturuldu!');
      setShowAddModal(false);
      resetOrderForm();
      fetchOrders();
      fetchStats();
    } catch (error) {
      console.error('Sipariş oluşturulamadı:', error);
      alert('❌ Hata: ' + (error.response?.data?.error || 'Sipariş oluşturulamadı!'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetOrderForm = () => {
    setOrderForm({
      customer_id: '',
      order_date: new Date().toISOString().split('T')[0],
      delivery_date: '',
      notes: ''
    });
    setCart([]);
    setSelectedProduct('');
    setQuantity(1);
  };

  const openDetailModal = async (order) => {
    try {
      const response = await orderAPI.getById(order.id);
      setSelectedOrder(response.data.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Sipariş detayı yüklenemedi:', error);
      alert('Sipariş detayı yüklenemedi!');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.update(orderId, { status: newStatus });
      alert('✅ Sipariş durumu güncellendi!');
      fetchOrders();
      fetchStats();
    } catch (error) {
      console.error('Durum güncellenemedi:', error);
      alert('❌ Durum güncellenemedi!');
    }
  };

  const deleteOrder = async (id, orderNumber) => {
    if (!window.confirm(`"${orderNumber}" siparişini silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      await orderAPI.delete(id);
      alert('Sipariş başarıyla silindi!');
      fetchOrders();
      fetchStats();
    } catch (error) {
      console.error('Sipariş silinemedi:', error);
      alert(error.response?.data?.error || 'Sipariş silinemedi!');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Beklemede': return 'bg-yellow-100 text-yellow-700';
      case 'Hazirlaniyor': return 'bg-blue-100 text-blue-700';
      case 'Kargoda': return 'bg-purple-100 text-purple-700';
      case 'Teslim Edildi': return 'bg-green-100 text-green-700';
      case 'Iptal': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Beklemede': return '⏳';
      case 'Hazirlaniyor': return '🔨';
      case 'Kargoda': return '🚚';
      case 'Teslim Edildi': return '✅';
      case 'Iptal': return '❌';
      default: return '📦';
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-500 mb-4"></div>
          <p className="text-xl text-gray-600">Siparişler yükleniyor...</p>
        </div>
      </div>
    );
  }

  const totals = calculateTotals();

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-display text-gray-800 mb-2">Siparişler</h1>
        <p className="text-gray-600">Tüm siparişlerinizi buradan yönetin</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Toplam Sipariş</p>
              <p className="text-3xl font-bold text-gray-800">{stats?.total_orders || 0}</p>
            </div>
            <div className="text-4xl">📦</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Beklemede</p>
              <p className="text-3xl font-bold text-gray-800">{stats?.pending_orders || 0}</p>
            </div>
            <div className="text-4xl">⏳</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Kargoda</p>
              <p className="text-3xl font-bold text-gray-800">{stats?.shipping_orders || 0}</p>
            </div>
            <div className="text-4xl">🚚</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Teslim Edildi</p>
              <p className="text-3xl font-bold text-gray-800">{stats?.delivered_orders || 0}</p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg border-t-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Aylık Ciro</p>
              <p className="text-3xl font-bold text-gray-800">
                ₺{(parseFloat(stats?.monthly_revenue || 0) / 1000).toFixed(0)}K
              </p>
            </div>
            <div className="text-4xl">💰</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Sipariş ara... (sipariş no, müşteri)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-6 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="Beklemede">Beklemede</option>
            <option value="Hazirlaniyor">Hazırlanıyor</option>
            <option value="Kargoda">Kargoda</option>
            <option value="Teslim Edildi">Teslim Edildi</option>
          </select>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition flex items-center gap-2 font-semibold"
          >
            <Plus size={20} />
            Yeni Sipariş
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Sipariş No</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Müşteri</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Tarih</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Tutar</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Durum</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || filterStatus !== 'all' 
                      ? '🔍 Arama kriterlerine uygun sipariş bulunamadı'
                      : '📭 Henüz sipariş eklenmemiş'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Package size={18} className="text-gray-400" />
                        <span className="font-semibold text-gray-800">{order.order_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-800">{order.customer_name}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2 text-gray-600">
                        <Calendar size={14} />
                        {new Date(order.order_date).toLocaleDateString('tr-TR')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <DollarSign size={14} className="text-gray-400" />
                        <span className="font-semibold text-gray-800">
                          ₺{parseFloat(order.total_amount).toLocaleString('tr-TR')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)} border-0 cursor-pointer`}
                      >
                        <option value="Beklemede">⏳ Beklemede</option>
                        <option value="Hazirlaniyor">🔨 Hazırlanıyor</option>
                        <option value="Kargoda">🚚 Kargoda</option>
                        <option value="Teslim Edildi">✅ Teslim Edildi</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openDetailModal(order)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Detay"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => deleteOrder(order.id, order.order_number)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Sil"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-center text-gray-600">
        Gösterilen: {filteredOrders.length} / {orders.length} sipariş
      </div>

      {/* SİPARİŞ EKLEME MODAL'I */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 rounded-t-3xl z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">Yeni Sipariş Oluştur</h2>
                  <p className="text-gray-600 text-sm mt-1">Müşteri seçin ve ürün ekleyin</p>
                </div>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    resetOrderForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateOrder} className="p-8">
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">👤</span>
                    Müşteri Bilgileri
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Müşteri Seçin <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={orderForm.customer_id}
                        onChange={(e) => setOrderForm({...orderForm, customer_id: e.target.value})}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="">Müşteri Seçin</option>
                        {customers.map(customer => (
                          <option key={customer.id} value={customer.id}>
                            {customer.company_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sipariş Tarihi <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={orderForm.order_date}
                          onChange={(e) => setOrderForm({...orderForm, order_date: e.target.value})}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Teslimat Tarihi
                        </label>
                        <input
                          type="date"
                          value={orderForm.delivery_date}
                          onChange={(e) => setOrderForm({...orderForm, delivery_date: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notlar
                      </label>
                      <textarea
                        value={orderForm.notes}
                        onChange={(e) => setOrderForm({...orderForm, notes: e.target.value})}
                        rows="3"
                        placeholder="Sipariş hakkında notlar..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">📦</span>
                    Ürün Ekle
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ürün Seçin
                      </label>
                      <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                      >
                        <option value="">Ürün Seçin</option>
                        {products.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.product_name} - ₺{parseFloat(product.sale_price).toLocaleString('tr-TR')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Miktar
                      </label>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                        min="1"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={addToCart}
                      className="w-full px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition font-semibold flex items-center justify-center gap-2"
                    >
                      <Plus size={20} />
                      Sepete Ekle
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🛒</span>
                  Sepet ({cart.length} ürün)
                </h3>

                {cart.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Sepet boş. Ürün ekleyin.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white/50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">Ürün</th>
                          <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700">Miktar</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Birim Fiyat</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">KDV</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Toplam</th>
                          <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-100">
                        {cart.map((item, index) => {
                          const itemSubtotal = item.quantity * item.unit_price;
                          const itemVat = itemSubtotal * (item.vat_rate / 100);
                          const itemTotal = itemSubtotal + itemVat;

                          return (
                            <tr key={index}>
                              <td className="px-4 py-3 text-sm">{item.product_name}</td>
                              <td className="px-4 py-3 text-center text-sm">{item.quantity}</td>
                              <td className="px-4 py-3 text-right text-sm">₺{item.unit_price.toLocaleString('tr-TR')}</td>
                              <td className="px-4 py-3 text-right text-sm">%{item.vat_rate}</td>
                              <td className="px-4 py-3 text-right text-sm font-semibold">₺{itemTotal.toLocaleString('tr-TR')}</td>
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(index)}
                                  className="text-red-600 hover:bg-red-50 p-1 rounded transition"
                                >
                                  <X size={18} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💰</span>
                  Tutar Özeti
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ara Toplam:</span>
                    <span className="font-semibold">₺{parseFloat(totals.subtotal).toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">KDV:</span>
                    <span className="font-semibold">₺{parseFloat(totals.vatAmount).toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t-2 border-orange-200">
                    <span className="font-bold text-lg">GENEL TOPLAM:</span>
                    <span className="font-bold text-lg text-red-600">₺{parseFloat(totals.total).toLocaleString('tr-TR')}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetOrderForm();
                  }}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-semibold"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || cart.length === 0}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                      Oluşturuluyor...
                    </>
                  ) : (
                    <>
                      <Package size={20} />
                      Sipariş Oluştur
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAY MODAL'I */}
      {showDetailModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">Sipariş Detayı</h2>
                  <p className="text-gray-600 text-sm mt-1">{selectedOrder.order_number}</p>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-blue-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">👤</span>
                    Müşteri Bilgileri
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-semibold">Firma:</span> {selectedOrder.customer_name}</p>
                    <p><span className="font-semibold">Telefon:</span> {selectedOrder.customer_phone || '-'}</p>
                    <p><span className="font-semibold">Adres:</span> {selectedOrder.customer_address || '-'}</p>
                  </div>
                </div>

                <div className="bg-green-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">📋</span>
                    Sipariş Bilgileri
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-semibold">Sipariş No:</span> {selectedOrder.order_number}</p>
                    <p><span className="font-semibold">Tarih:</span> {new Date(selectedOrder.order_date).toLocaleDateString('tr-TR')}</p>
                    <p><span className="font-semibold">Durum:</span> 
                      <span className={`ml-2 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusIcon(selectedOrder.status)} {selectedOrder.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📦</span>
                  Sipariş Kalemleri
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700">Ürün</th>
                        <th className="px-4 py-2 text-center text-xs font-semibold text-gray-700">Miktar</th>
                        <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Birim Fiyat</th>
                        <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">KDV</th>
                        <th className="px-4 py-2 text-right text-xs font-semibold text-gray-700">Toplam</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-purple-100">
                      {selectedOrder.items?.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm">{item.product_name}</td>
                          <td className="px-4 py-3 text-center text-sm">{item.quantity}</td>
                          <td className="px-4 py-3 text-right text-sm">₺{parseFloat(item.unit_price).toLocaleString('tr-TR')}</td>
                          <td className="px-4 py-3 text-right text-sm">%{item.vat_rate}</td>
                          <td className="px-4 py-3 text-right text-sm font-semibold">₺{parseFloat(item.total).toLocaleString('tr-TR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💰</span>
                  Tutar Özeti
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ara Toplam:</span>
                    <span className="font-semibold">₺{parseFloat(selectedOrder.subtotal).toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">KDV:</span>
                    <span className="font-semibold">₺{parseFloat(selectedOrder.vat_amount).toLocaleString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t-2 border-orange-200">
                    <span className="font-bold text-lg">GENEL TOPLAM:</span>
                    <span className="font-bold text-lg text-red-600">₺{parseFloat(selectedOrder.total_amount).toLocaleString('tr-TR')}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-800 mb-2">📝 Notlar</h3>
                  <p className="text-gray-600 text-sm">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;