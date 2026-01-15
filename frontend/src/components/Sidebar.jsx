import React, { useState } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Users, FileText, BarChart3, Settings } from 'lucide-react';

const Sidebar = ({ onNavigate }) => {
  const [activePage, setActivePage] = useState('dashboard');

  const handleClick = (path) => {
    setActivePage(path);
    onNavigate(path);
  };

  const menuItems = [
    { 
      id: 'dashboard', 
      path: 'dashboard',
      icon: LayoutDashboard, 
      label: 'Dashboard'
    },
    { 
      id: 'orders', 
      path: 'orders',
      icon: ShoppingCart, 
      label: 'Siparişler'
    },
    { 
      id: 'products', 
      path: 'products',
      icon: Package, 
      label: 'Stok Yönetimi'
    },
    { 
      id: 'customers', 
      path: 'customers',
      icon: Users, 
      label: 'Müşteriler'
    },
    { 
      id: 'production', 
      path: 'production',
      icon: FileText, 
      label: 'Üretim Takibi'
    },
    { 
      id: 'reports', 
      path: 'reports',
      icon: BarChart3, 
      label: 'Raporlar'
    },
    { 
      id: 'settings', 
      path: 'settings',
      icon: Settings, 
      label: 'Ayarlar'
    }
  ];

  return (
    <div className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-2xl z-50">
      <div className="h-full flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center text-2xl font-bold shadow-lg">
              TB
            </div>
            <div>
              <h1 className="text-xl font-bold font-display">TekstilB2B</h1>
              <p className="text-xs text-slate-400">Enterprise System</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.path;
            
            return (
              <button
                key={item.id}
                onClick={() => handleClick(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-lg shadow-red-500/50'
                    : 'hover:bg-slate-700/50'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
                )}
                
                <Icon 
                  size={20} 
                  className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}
                />
                
                <span className={`flex-1 text-left font-medium ${
                  isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                }`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 rounded-xl">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center font-bold">
              M
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">Mehmet Ordu</p>
              <p className="text-xs text-slate-400">Admin</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;