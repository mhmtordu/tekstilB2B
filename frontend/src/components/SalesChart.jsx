import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const SalesChart = () => {
  const data = {
    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
    datasets: [
      {
        label: 'Sipariş Tutarı (₺)',
        data: [420000, 580000, 650000, 520000, 780000, 890000, 720000, 650000, 830000, 920000, 850000, 892000],
        backgroundColor: 'rgba(255, 107, 107, 0.8)',
        borderColor: 'rgb(255, 107, 107)',
        borderWidth: 2,
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(26, 31, 58, 0.95)',
        padding: 12,
        titleFont: {
          size: 14,
          weight: 'bold',
        },
        bodyFont: {
          size: 13,
        },
        borderColor: 'rgba(255, 107, 107, 0.5)',
        borderWidth: 1,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return '₺' + context.parsed.y.toLocaleString('tr-TR');
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
          drawBorder: false,
        },
        ticks: {
          callback: function(value) {
            return '₺' + (value / 1000) + 'K';
          },
          font: {
            size: 12,
          },
          color: '#718096',
        },
      },
      x: {
        grid: {
          display: false,
          drawBorder: false,
        },
        ticks: {
          font: {
            size: 12,
            weight: '500',
          },
          color: '#718096',
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-lg animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Aylık Satış Performansı</h3>
          <p className="text-sm text-gray-500">Son 12 aylık sipariş trendi</p>
        </div>
        <select className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 focus:border-red-300 focus:ring-2 focus:ring-red-100 outline-none">
          <option>Aylık</option>
          <option>Haftalık</option>
          <option>Günlük</option>
        </select>
      </div>
      <div className="h-80">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};

export default SalesChart;
