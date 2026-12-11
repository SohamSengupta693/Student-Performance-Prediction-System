import React from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

const COLOR_MAP = {
  Excellent: '#10b981',
  Good: '#2563eb',
  Average: '#f59e0b',
  'At Risk': '#ef4444',
};

export default function AttendanceVsMarksChart({ points = [] }) {
  const categories = ['Excellent', 'Good', 'Average', 'At Risk'];

  const datasets = categories.map((cat) => ({
    label: cat,
    data: points
      .filter((p) => p.category === cat)
      .map((p) => ({ x: p.attendance, y: p.marks, name: p.name })),
    backgroundColor: COLOR_MAP[cat],
    pointRadius: 5,
    pointHoverRadius: 6,
  }));

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        title: { display: true, text: 'Attendance (%)' },
        min: 0,
        max: 100,
        grid: { color: '#f1f5f9' },
      },
      y: {
        title: { display: true, text: 'Previous Marks (%)' },
        min: 0,
        max: 100,
        grid: { color: '#f1f5f9' },
      },
    },
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const raw = ctx.raw;
            return `${raw.name || 'Student'}: Attendance ${raw.x}%, Marks ${raw.y}%`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height: '260px' }}>
      <Scatter data={{ datasets }} options={options} />
    </div>
  );
}
