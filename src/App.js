import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

// Maintenance
import Membership from './pages/maintenance/Membership';
import Books from './pages/maintenance/Books';
import Users from './pages/maintenance/Users';

// Reports
import ActiveIssues from './pages/reports/ActiveIssues';
import MasterMemberships from './pages/reports/MasterMemberships';
import MasterBooks from './pages/reports/MasterBooks';
import MasterMovies from './pages/reports/MasterMovies';
import OverdueReturns from './pages/reports/OverdueReturns';

// Transactions
import Availability from './pages/transactions/Availability';
import IssueBook from './pages/transactions/IssueBook';
import ReturnBook from './pages/transactions/ReturnBook';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            {/* Maintenance Routes - Admin Only */}
            <Route
              path="/maintenance/membership"
              element={
                <PrivateRoute adminOnly={true}>
                  <Membership />
                </PrivateRoute>
              }
            />
            <Route
              path="/maintenance/books"
              element={
                <PrivateRoute adminOnly={true}>
                  <Books />
                </PrivateRoute>
              }
            />
            <Route
              path="/maintenance/users"
              element={
                <PrivateRoute adminOnly={true}>
                  <Users />
                </PrivateRoute>
              }
            />

            {/* Reports Routes - Available to All */}
            <Route
              path="/reports/active-issues"
              element={
                <PrivateRoute>
                  <ActiveIssues />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports/memberships"
              element={
                <PrivateRoute>
                  <MasterMemberships />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports/books"
              element={
                <PrivateRoute>
                  <MasterBooks />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports/movies"
              element={
                <PrivateRoute>
                  <MasterMovies />
                </PrivateRoute>
              }
            />
            <Route
              path="/reports/overdue"
              element={
                <PrivateRoute>
                  <OverdueReturns />
                </PrivateRoute>
              }
            />

            {/* Transaction Routes - Available to All */}
            <Route
              path="/transactions/availability"
              element={
                <PrivateRoute>
                  <Availability />
                </PrivateRoute>
              }
            />
            <Route
              path="/transactions/issue"
              element={
                <PrivateRoute>
                  <IssueBook />
                </PrivateRoute>
              }
            />
            <Route
              path="/transactions/return"
              element={
                <PrivateRoute>
                  <ReturnBook />
                </PrivateRoute>
              }
            />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
