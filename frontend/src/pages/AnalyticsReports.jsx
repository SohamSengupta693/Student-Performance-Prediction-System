import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { api } from '../services/api';
import PerformanceDistributionChart from '../components/charts/PerformanceDistributionChart';
import PerformancePieChart from '../components/charts/PerformancePieChart';
import SemesterComparisonChart from '../components/charts/SemesterComparisonChart';
import AttendanceVsMarksChart from '../components/charts/AttendanceVsMarksChart';

export default function AnalyticsReports() {
  const [dashboard, setDashboard] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getMlMetrics()])
      .then(([dashData, mlData]) => {
        setDashboard(dashData);
        setMetrics(mlData);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!dashboard) return <div className="card">Loading analytics &amp; reports...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics &amp; Reports</h1>
          <p className="page-subtitle">
            Database-driven academic analytics, semester comparisons, and downloadable reports.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a href={api.exportReportUrl} className="btn btn-outline" download>
            <Download size={16} /> Export CSV
          </a>
          <a href={api.exportPdfUrl} className="btn btn-primary" download>
            <FileText size={16} /> Export PDF Report
          </a>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Performance Distribution (Bar)</h2>
              <p className="card-subtitle">Student count by predicted category</p>
            </div>
          </div>
          <PerformanceDistributionChart distribution={dashboard.category_distribution} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Performance Share (Pie)</h2>
              <p className="card-subtitle">Proportional breakdown across categories</p>
            </div>
          </div>
          <PerformancePieChart distribution={dashboard.category_distribution} />
        </div>
      </div>

      <div className="grid-2 mt-4">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Semester-Wise Comparison (Line)</h2>
              <p className="card-subtitle">Average marks and attendance by semester</p>
            </div>
          </div>
          <SemesterComparisonChart semesterData={dashboard.semester_comparison} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Attendance vs. Marks (Scatter)</h2>
              <p className="card-subtitle">Correlation across student records</p>
            </div>
          </div>
          <AttendanceVsMarksChart points={dashboard.attendance_vs_marks} />
        </div>
      </div>

      {metrics && (
        <div className="card mt-4">
          <div className="card-header">
            <div>
              <h2 className="card-title">ML Model Evaluation ({metrics.selected_model})</h2>
              <p className="card-subtitle">
                Dataset: {metrics.dataset_type} ({metrics.train_samples} train / {metrics.test_samples} test)
              </p>
            </div>
          </div>
          <div className="grid-4">
            <div className="card">
              <div className="stat-label">Accuracy</div>
              <div className="stat-value">{(metrics.accuracy * 100).toFixed(1)}%</div>
            </div>
            <div className="card">
              <div className="stat-label">Precision (Weighted)</div>
              <div className="stat-value">{(metrics.precision_weighted * 100).toFixed(1)}%</div>
            </div>
            <div className="card">
              <div className="stat-label">Recall (Weighted)</div>
              <div className="stat-value">{(metrics.recall_weighted * 100).toFixed(1)}%</div>
            </div>
            <div className="card">
              <div className="stat-label">F1-Score (Weighted)</div>
              <div className="stat-value">{(metrics.f1_weighted * 100).toFixed(1)}%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
