import React from 'react';
import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES = [
  { prefix: '/students/add', title: 'Add Student' },
  { prefix: '/students/', title: 'Student Details' },
  { prefix: '/students', title: 'Students' },
  { prefix: '/predict', title: 'Performance Prediction' },
  { prefix: '/at-risk', title: 'At-Risk Students' },
  { prefix: '/analytics', title: 'Analytics & Reports' },
  { prefix: '/settings', title: 'Settings' },
  { prefix: '/', title: 'Dashboard' },
];

export default function Header({ onMobileMenuClick }) {
  const { pathname } = useLocation();
  const matched = ROUTE_TITLES.find((r) =>
    r.prefix === '/' ? pathname === '/' : pathname.startsWith(r.prefix)
  );
  const pageTitle = matched ? matched.title : 'Student Performance Prediction System';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onMobileMenuClick}
          aria-label="Open menu"
        >
          <Menu size={16} />
        </button>
        <span className="topbar-title">{pageTitle}</span>
      </div>
      <div className="topbar-right">
        <span className="sample-tag">SQLite + ML Connected</span>
      </div>
    </header>
  );
}
