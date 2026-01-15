import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const DonutChart = () => {
  const data = {
    labels: ['Tamamlandı', 'Devam Ediyor', 'Beklemede'],
    datasets: [
      {
        data: [68.2, 23.5, 8.3],
        backgroundColor: [
          'rgb(81, 207, 102)',
          'rgb(255, 217, 61)',
          'rgb(255, 107, 107)',
        ],
        borderWidth: 0,
        spacing: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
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
        callbacks: {
          label: function(context) {
            return context.label + ': ' + context.parsed + '%';
          },
        },
      },
    },
    cutout: '70%',
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-lg animate-fade-in-up">
      <h3 className="text-xl font-bold text-gray-900 mb-2">Sipariş Durumu</h3>
      <p className="text-sm text-gray-500 mb-6">Genel sipariş dağılımı</p>
      <div className="flex flex-col items-center">
        <div className="w-48 h-48">
          <Doughnut data={data} options={options} />
        </div>
        <div className="mt-6 w-full space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm text-gray-600">Tamamlandı</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">68.2%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-sm text-gray-600">Devam Ediyor</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">23.5%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-gray-600">Beklemede</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">8.3%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonutChart;
