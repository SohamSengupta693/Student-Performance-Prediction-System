import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function SemesterComparisonChart({ semesterData = [] }) {
  const labels = semesterData.map((d) => d.semester);

  const data = {
    labels,
    datasets: [
      {
        label: 'Average Marks (%)',
        data: semesterData.map((d) => d.average_marks),
        borderColor: '#2563eb',
        backgroundColor: '#2563eb',
        tension: 0.25,
      },
      {
        label: 'Average Attendance (%)',
        data: semesterData.map((d) => d.average_attendance),
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        tension: 0.25,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: { min: 0, max: 100, grid: { color: '#f1f5f9' } },
    },
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  return (
    <div style={{ height: '250px' }}>
      <Line data={data} options={options} />
    </div>
  );
}
