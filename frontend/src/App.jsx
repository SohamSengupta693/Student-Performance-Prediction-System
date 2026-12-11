import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import StudentManagement from './pages/StudentManagement';
import AddStudent from './pages/AddStudent';
import StudentDetails from './pages/StudentDetails';
import PerformancePrediction from './pages/PerformancePrediction';
import AtRiskStudents from './pages/AtRiskStudents';
import AnalyticsReports from './pages/AnalyticsReports';
import Settings from './pages/Settings';

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const layoutClass = [
    'app-layout',
    sidebarCollapsed ? 'sidebar-collapsed' : '',
    mobileNavOpen ? 'mobile-nav-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <BrowserRouter>
      <div className={layoutClass}>
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          onMobileClose={() => setMobileNavOpen(false)}
        />
        <div className="main-wrapper">
          <Header onMobileMenuClick={() => setMobileNavOpen((o) => !o)} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<StudentManagement />} />
              <Route path="/students/add" element={<AddStudent />} />
              <Route path="/students/:id" element={<StudentDetails />} />
              <Route path="/predict" element={<PerformancePrediction />} />
              <Route path="/at-risk" element={<AtRiskStudents />} />
              <Route path="/analytics" element={<AnalyticsReports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
