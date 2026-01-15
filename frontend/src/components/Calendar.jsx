import React from 'react';
import { Phone, CheckSquare, Truck } from 'lucide-react';

const Calendar = () => {
  const activities = [
    {
      id: 1,
      icon: Phone,
      title: 'Müşteri Görüşmesi',
      description: 'Koç Tekstil - Yeni sipariş görüşmesi',
      time: '14:00',
      color: 'red'
    },
    {
      id: 2,
      icon: CheckSquare,
      title: 'Stok Kontrolü',
      description: 'Haftalık envanter sayımı',
      time: '15:30',
      color: 'blue'
    },
    {
      id: 3,
      icon: Truck,
      title: 'Sevkiyat',
      description: 'LC Waikiki siparişi gönderiliyor',
      time: '17:00',
      color: 'green'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      red: {
        bg: 'bg-red-100',
        border: 'border-red-500',
        text: 'text-red-600'
      },
      blue: {
        bg: 'bg-blue-100',
        border: 'border-blue-500',
        text: 'text-blue-600'
      },
      green: {
        bg: 'bg-green-100',
        border: 'border-green-500',
        text: 'text-green-600'
      }
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Mini Calendar */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Bugün, 08 Ocak</h3>
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-gray-500">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {[30, 31, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((day, index) => (
            <div
              key={index}
              className={`calendar-day text-center text-sm p-2 ${
                day === 8
                  ? 'active'
                  : day < 1
                  ? 'text-gray-400'
                  : 'text-gray-900'
              }`}
            >
              {day}
            </div>
          ))}
        </div>
      </div>

      {/* Today's Activities */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Bugünkü Aktiviteler</h3>
        <div className="space-y-3">
          {activities.map((activity) => {
            const Icon = activity.icon;
            const colors = getColorClasses(activity.color);
            
            return (
              <div
                key={activity.id}
                className={`activity-card bg-white rounded-2xl p-5 ${colors.border} shadow-sm hover:shadow-md`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${colors.text}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{activity.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.description}</p>
                    <p className={`text-xs font-medium mt-2 ${colors.text}`}>{activity.time}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
