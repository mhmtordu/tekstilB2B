import React from 'react';
import { Search, Bell } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="px-8 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Hoş geldiniz, işletmenizin genel görünümü</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Ara..." 
              className="px-6 py-3 pr-12 rounded-2xl border border-gray-200 focus:border-red-300 focus:ring-2 focus:ring-red-100 outline-none transition w-80"
            />
            <Search className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2" />
          </div>
          <button className="relative p-3 rounded-xl hover:bg-gray-100 transition">
            <Bell className="w-6 h-6 text-gray-600" />
            <span className="notification-badge">3</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
