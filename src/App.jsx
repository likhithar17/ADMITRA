import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AdmissionProcessing from './pages/AdmissionProcessing';
import BranchManagement from './pages/BranchManagement';
import AdmittedStudents from './pages/AdmittedStudents';
import WaitingList from './pages/WaitingList';
import FeeManagement from './pages/FeeManagement';
import StudentSearch from './pages/StudentSearch';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="applications" element={<Applications />} />
          <Route path="process" element={<AdmissionProcessing />} />
          <Route path="branches" element={<BranchManagement />} />
          <Route path="admitted" element={<AdmittedStudents />} />
          <Route path="waiting-list" element={<WaitingList />} />
          <Route path="fees" element={<FeeManagement />} />
          <Route path="students" element={<StudentSearch />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
