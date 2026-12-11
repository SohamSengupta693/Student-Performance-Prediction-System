import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function AtRiskStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getAtRiskStudents()
      .then((data) => setStudents(data.at_risk_students || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">At-Risk Students</h1>
          <p className="page-subtitle">
            Students flagged for At Risk classification, poor attendance, or declining marks.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Attendance</th>
                <th>Exam Marks</th>
                <th>Category</th>
                <th>Risk Reasons</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '24px' }}>
                    Loading at-risk analysis...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                    No at-risk students detected.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.roll_number}</td>
                    <td>{s.student_name}</td>
                    <td>{s.latest_record ? `${s.latest_record.attendance_percentage}%` : '-'}</td>
                    <td>{s.latest_record ? `${s.latest_record.previous_exam_marks}%` : '-'}</td>
                    <td>
                      <StatusBadge category={s.latest_prediction?.predicted_category || 'At Risk'} />
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {(s.risk_reasons || []).join('; ')}
                    </td>
                    <td>
                      <Link to={`/students/${s.id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} /> View
                      </Link>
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
