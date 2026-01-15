import React from 'react';

const OrdersTable = () => {
  const orders = [
    {
      id: '#SIP-2401',
      customer: 'Koç Tekstil A.Ş.',
      product: 'Pamuklu Kumaş - 5000m',
      date: '08 Oca 2026',
      amount: '₺45,200',
      status: 'completed',
      statusText: 'Tamamlandı'
    },
    {
      id: '#SIP-2400',
      customer: 'Mavi Jeans Ltd.',
      product: 'Denim Kumaş - 3000m',
      date: '07 Oca 2026',
      amount: '₺38,900',
      status: 'ongoing',
      statusText: 'Üretimde'
    },
    {
      id: '#SIP-2399',
      customer: 'LC Waikiki',
      product: 'Polyester - 8000m',
      date: '06 Oca 2026',
      amount: '₺52,750',
      status: 'ongoing',
      statusText: 'Kargoda'
    },
    {
      id: '#SIP-2398',
      customer: 'DeFacto Perakende',
      product: 'Viskon - 4500m',
      date: '05 Oca 2026',
      amount: '₺29,600',
      status: 'pending',
      statusText: 'Beklemede'
    },
    {
      id: '#SIP-2397',
      customer: 'Boyner Büyük Mağ.',
      product: 'Yün Karışım - 2000m',
      date: '04 Oca 2026',
      amount: '₺67,800',
      status: 'completed',
      statusText: 'Tamamlandı'
    },
  ];

  const getStatusClass = (status) => {
    const classes = {
      completed: 'bg-gradient-to-r from-green-500 to-green-600 text-white',
      ongoing: 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900',
      pending: 'bg-gradient-to-r from-red-500 to-red-600 text-white'
    };
    return classes[status] || '';
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg overflow-hidden animate-fade-in-up">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Son Siparişler</h3>
            <p className="text-sm text-gray-500 mt-1">En güncel sipariş hareketleri</p>
          </div>
          <button className="text-sm text-red-600 font-semibold hover:text-red-700 transition">
            Tümünü Gör →
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Sipariş No
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Müşteri
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Ürün
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Tarih
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Tutar
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Durum
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
              <tr key={order.id} className="table-row border-b border-gray-200">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.id}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{order.customer}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{order.product}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{order.date}</td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-900">{order.amount}</td>
                <td className="px-6 py-4">
                  <span className={`badge px-4 py-2 rounded-xl text-xs font-semibold ${getStatusClass(order.status)}`}>
                    {order.statusText}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrdersTable;
