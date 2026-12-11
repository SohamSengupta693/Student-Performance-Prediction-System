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

export default function AttendanceOverviewChart({ bands }) {
  const labels = ['90-100%', '75-89%', '60-74%', '<60%'];
  const values = labels.map((l) => bands?.[l] || 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Students',
        data: values,
        backgroundColor: '#2563eb',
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
