import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  AlertTriangle,
  BarChart2,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/predict', label: 'Performance Prediction', icon: TrendingUp },
  { to: '/at-risk', label: 'At-Risk Students', icon: AlertTriangle },
  { to: '/analytics', label: 'Analytics & Reports', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, onToggleCollapse, onMobileClose }) {
  return (
    <>
      <div className="sidebar-backdrop" onClick={onMobileClose} />
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <GraduationCap size={20} color="#2563eb" />
            <span className="sidebar-brand-text">SPPS Portal</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onMobileClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          B.Tech CSBS &middot; Academic Analytics
        </div>
      </aside>
    </>
  );
}
