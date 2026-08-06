import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import JobPostings from './pages/JobPostings';
import CandidateUpload from './pages/CandidateUpload';
import CandidateAnalysis from './pages/CandidateAnalysis';
import CandidateComparison from './pages/CandidateComparison';
import Profile from './pages/Profile';

function Layout() {
  return (
    <div className="min-h-screen bg-[#0A0D14] flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/jobs" element={<JobPostings />} />
            <Route path="/upload" element={<CandidateUpload />} />
            <Route path="/candidates/:id" element={<CandidateAnalysis />} />
            <Route path="/compare" element={<CandidateComparison />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={<Layout />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
