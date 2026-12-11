import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, Plus, ArrowUpDown } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const PAGE_SIZE = 8;

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStudents = () => {
    setLoading(true);
    api
      .getStudents({ search: search.trim() })
      .then((data) => {
        setStudents(data.students || []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadStudents();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student "${name}" and all associated academic records?`)) return;
    try {
      await api.deleteStudent(id);
      loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const processedStudents = useMemo(() => {
    const filtered = students.filter((s) => {
      const matchesSemester = !semester || String(s.semester) === semester;
      return matchesSemester;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'marks') {
        const va = a.latest_record?.previous_exam_marks ?? -1;
        const vb = b.latest_record?.previous_exam_marks ?? -1;
        return sortOrder === 'asc' ? va - vb : vb - va;
      }
      if (sortBy === 'attendance') {
        const va = a.latest_record?.attendance_percentage ?? -1;
        const vb = b.latest_record?.attendance_percentage ?? -1;
        return sortOrder === 'asc' ? va - vb : vb - va;
      }
      return 0;
    });

    return sorted;
  }, [students, semester, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedStudents.length / PAGE_SIZE));
  const pagedStudents = processedStudents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            Manage student profiles, attendance, and examination records.
          </p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <Plus size={16} /> Add Student
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form className="toolbar" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="form-control"
            placeholder="Search by name or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: '1 1 240px' }}
          />
          <select
            className="form-control"
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={String(sem)}>
                Semester {sem}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-outline">
            Search
          </button>
        </form>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Sem</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('attendance')}
                    style={{
                      background: 'none',
                      border: 'none',
                      font: 'inherit',
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Attendance <ArrowUpDown size={12} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('marks')}
                    style={{
                      background: 'none',
                      border: 'none',
                      font: 'inherit',
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Exam Marks <ArrowUpDown size={12} />
                  </button>
                </th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '24px' }}>
                    Loading students...
                  </td>
                </tr>
              ) : pagedStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                    No matching students found.
                  </td>
                </tr>
              ) : (
                pagedStudents.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.roll_number}</td>
                    <td>{s.student_name}</td>
                    <td>{s.department}</td>
                    <td>{s.semester}</td>
                    <td>
                      {s.latest_record ? `${s.latest_record.attendance_percentage}%` : '-'}
                    </td>
                    <td>
                      {s.latest_record ? `${s.latest_record.previous_exam_marks}%` : '-'}
                    </td>
                    <td>
                      <StatusBadge category={s.latest_prediction?.predicted_category} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Link to={`/students/${s.id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} /> View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(s.id, s.student_name)}
                          aria-label={`Delete ${s.student_name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '16px',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              Page {page} of {totalPages} ({processedStudents.length} students)
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
