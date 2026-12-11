import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Award, CalendarCheck, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PerformanceDistributionChart from '../components/charts/PerformanceDistributionChart';
import AttendanceOverviewChart from '../components/charts/AttendanceOverviewChart';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentStudents, setRecentStudents] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getStudents()])
      .then(([dashData, studentsData]) => {
        setStats(dashData);
        setRecentStudents((studentsData.students || []).slice(0, 5));
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-error">Failed to load dashboard: {error}</div>;
  if (!stats) return <div className="card">Loading dashboard analytics...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Live academic overview from SQLite database and ML predictions.
          </p>
        </div>
      </div>

      <div className="grid-4">
        <StatCard
          label="Total Students"
          value={stats.total_students}
          meta="Stored in SQLite"
          icon={Users}
        />
        <StatCard
          label="Average Marks"
          value={`${stats.average_marks}%`}
          meta="Previous exam average"
          icon={Award}
        />
        <StatCard
          label="Average Attendance"
          value={`${stats.average_attendance}%`}
          meta="Target: 75%+"
          icon={CalendarCheck}
        />
        <StatCard
          label="At-Risk Students"
          value={stats.at_risk_count}
          meta="Require academic attention"
          icon={AlertTriangle}
        />
      </div>

      <div className="grid-2 mt-4">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Student Performance</h2>
              <p className="card-subtitle">Distribution across predicted categories</p>
            </div>
          </div>
          <PerformanceDistributionChart distribution={stats.category_distribution} />
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Attendance Overview</h2>
              <p className="card-subtitle">Students grouped by attendance band</p>
            </div>
          </div>
          <AttendanceOverviewChart bands={stats.attendance_bands} />
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Student Activity</h2>
            <p className="card-subtitle">Latest student records and prediction status</p>
          </div>
          <Link to="/students" className="btn btn-outline btn-sm">
            View All Students
          </Link>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student</th>
                <th>Attendance</th>
                <th>Exam Marks</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No student records found.
                  </td>
                </tr>
              ) : (
                recentStudents.map((s) => (
                  <tr key={s.id}>
                    <td>{s.roll_number}</td>
                    <td>
                      <Link
                        to={`/students/${s.id}`}
                        style={{ color: 'var(--accent)', fontWeight: 500 }}
                      >
                        {s.student_name}
                      </Link>
                    </td>
                    <td>{s.latest_record ? `${s.latest_record.attendance_percentage}%` : '-'}</td>
                    <td>{s.latest_record ? `${s.latest_record.previous_exam_marks}%` : '-'}</td>
                    <td>
                      <StatusBadge category={s.latest_prediction?.predicted_category} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
