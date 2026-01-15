import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import SalesChart from '../components/SalesChart';
import DonutChart from '../components/DonutChart';
import OrdersTable from '../components/OrdersTable';
import Calendar from '../components/Calendar';
import { customerAPI, productAPI, orderAPI } from '../services/api';

const Dashboard = () => {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [customersResponse, customerStatsResponse, productStatsResponse, orderStatsResponse] = await Promise.all([
          customerAPI.getAll(),
          customerAPI.getStats(),
          productAPI.getStats(),
          orderAPI.getStats()
        ]);

        setCustomers(customersResponse.data);
        setStats({
          customers: customerStatsResponse.data,
          products: productStatsResponse.data.data,
          orders: orderStatsResponse.data.data
        });
        setError(null);
      } catch (err) {
        console.error('Veri yükleme hatası:', err);
        setError('Veriler yüklenirken hata oluştu');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-500 mb-4"></div>
          <p className="text-xl text-gray-600">Veriler yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md">
          <p className="text-red-600 text-lg font-semibold mb-2">❌ Hata!</p>
          <p className="text-red-500">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  const monthlyRevenue = parseFloat(stats?.orders?.monthly_revenue || 0);
  const totalRevenue = parseFloat(stats?.orders?.total_revenue || 0);

  const statsData = [
    {
      icon: '📦',
      title: 'Toplam Sipariş',
      value: stats?.orders?.total_orders || '0',
      subtitle: `${stats?.orders?.pending_orders || 0} beklemede`,
      trend: 12.5,
      delay: 1
    },
    {
      icon: '💰',
      title: 'Aylık Gelir',
      value: `₺${(monthlyRevenue / 1000).toFixed(0)}K`,
      subtitle: `Toplam: ₺${(totalRevenue / 1000).toFixed(0)}K`,
      trend: 23.8,
      delay: 2
    },
    {
      icon: '👥',
      title: 'Aktif Müşteri',
      value: stats?.customers?.active_customers || '0',
      subtitle: `${stats?.customers?.total_customers || 0} toplam müşteri`,
      trend: 8.2,
      delay: 3
    },
    {
      icon: '⏳',
      title: 'Bekleyen Sipariş',
      value: stats?.orders?.pending_orders || '0',
      subtitle: `${stats?.orders?.preparing_orders || 0} hazırlanıyor`,
      trend: -5.3,
      delay: 4
    }
  ];

  return (
    <div className="p-8">
      <div className="bg-gradient-to-r from-red-500 via-red-600 to-teal-500 rounded-3xl p-8 text-white mb-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-bold font-display mb-2">Merhaba, ABC Tekstil! 👋</h2>
            <p className="text-white/90 text-lg">Bugün işletmenizin performansını kontrol edin</p>
            <p className="text-white/70 text-sm mt-2">
              {customers.length} müşteri • {stats?.orders?.total_orders || 0} sipariş • Backend bağlantısı aktif ✅
            </p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold font-display">₺{(monthlyRevenue / 1000).toFixed(0)}K</div>
            <p className="text-white/80 text-sm mt-1">Bu Ay Toplam Ciro</p>
            <p className="text-green-300 text-sm mt-1">↗ %18.5 artış</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        <div>
          <DonutChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <OrdersTable />
        </div>
        <div>
          <Calendar />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;