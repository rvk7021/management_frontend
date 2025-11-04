import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user.name}!</h1>
        <p>Library Management System Dashboard</p>
      </div>

      <div className="dashboard-grid">
        {isAdmin() && (
          <div className="dashboard-section">
            <h2>🔧 Maintenance</h2>
            <p>Admin Only - Manage system data</p>
            <div className="card-grid">
              <Link to="/maintenance/membership" className="dashboard-card">
                <span className="card-icon">👥</span>
                <h3>Membership</h3>
                <p>Add/Update memberships</p>
              </Link>
              <Link to="/maintenance/books" className="dashboard-card">
                <span className="card-icon">📚</span>
                <h3>Books & Movies</h3>
                <p>Add/Update books and movies</p>
              </Link>
              <Link to="/maintenance/users" className="dashboard-card">
                <span className="card-icon">⚙️</span>
                <h3>User Management</h3>
                <p>Manage system users</p>
              </Link>
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <h2>📊 Reports</h2>
          <p>View all reports and statistics</p>
          <div className="card-grid">
            <Link to="/reports/active-issues" className="dashboard-card">
              <span className="card-icon">📖</span>
              <h3>Active Issues</h3>
              <p>Currently issued items</p>
            </Link>
            <Link to="/reports/memberships" className="dashboard-card">
              <span className="card-icon">👥</span>
              <h3>Memberships</h3>
              <p>All memberships list</p>
            </Link>
            <Link to="/reports/books" className="dashboard-card">
              <span className="card-icon">📚</span>
              <h3>Books</h3>
              <p>Master list of books</p>
            </Link>
            <Link to="/reports/movies" className="dashboard-card">
              <span className="card-icon">🎬</span>
              <h3>Movies</h3>
              <p>Master list of movies</p>
            </Link>
            <Link to="/reports/overdue" className="dashboard-card">
              <span className="card-icon">⚠️</span>
              <h3>Overdue Returns</h3>
              <p>Items past due date</p>
            </Link>
          </div>
        </div>

        <div className="dashboard-section">
          <h2>💼 Transactions</h2>
          <p>Perform library transactions</p>
          <div className="card-grid">
            <Link to="/transactions/availability" className="dashboard-card">
              <span className="card-icon">🔍</span>
              <h3>Check Availability</h3>
              <p>Search for available items</p>
            </Link>
            <Link to="/transactions/issue" className="dashboard-card">
              <span className="card-icon">📤</span>
              <h3>Issue Book/Movie</h3>
              <p>Issue items to members</p>
            </Link>
            <Link to="/transactions/return" className="dashboard-card">
              <span className="card-icon">📥</span>
              <h3>Return Book/Movie</h3>
              <p>Process returns and fines</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

