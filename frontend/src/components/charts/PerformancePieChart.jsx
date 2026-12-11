import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function PerformancePieChart({ distribution }) {
  const labels = ['Excellent', 'Good', 'Average', 'At Risk'];
  const values = labels.map((l) => distribution?.[l] || 0);

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: ['#10b981', '#2563eb', '#f59e0b', '#ef4444'],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  return (
    <div style={{ height: '250px' }}>
      <Pie data={data} options={options} />
    </div>
  );
}
