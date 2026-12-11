import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function PerformanceDistributionChart({ distribution }) {
  const labels = ['Excellent', 'Good', 'Average', 'At Risk'];
  const values = labels.map((l) => distribution?.[l] || 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Students',
        data: values,
        backgroundColor: ['#10b981', '#2563eb', '#f59e0b', '#ef4444'],
        borderRadius: 4,
        barThickness: 34,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, precision: 0 },
        grid: { color: '#f1f5f9' },
      },
    },
  };

  return (
    <div style={{ height: '240px' }}>
      <Bar data={data} options={options} />
    </div>
  );
}
