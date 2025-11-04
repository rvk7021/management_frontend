import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          📚 Library Management System
        </Link>
        
        <div className="navbar-menu">
          <Link to="/dashboard" className="navbar-link">Home</Link>
          
          {isAdmin() && (
            <div className="navbar-dropdown">
              <button className="navbar-link">Maintenance ▼</button>
              <div className="dropdown-content">
                <Link to="/maintenance/membership">Add/Update Membership</Link>
                <Link to="/maintenance/books">Add/Update Books</Link>
                <Link to="/maintenance/users">User Management</Link>
              </div>
            </div>
          )}
          
          <div className="navbar-dropdown">
            <button className="navbar-link">Reports ▼</button>
            <div className="dropdown-content">
              <Link to="/reports/active-issues">Active Issues</Link>
              <Link to="/reports/memberships">Master Memberships</Link>
              <Link to="/reports/books">Master Books</Link>
              <Link to="/reports/movies">Master Movies</Link>
              <Link to="/reports/overdue">Overdue Returns</Link>
            </div>
          </div>
          
          <div className="navbar-dropdown">
            <button className="navbar-link">Transactions ▼</button>
            <div className="dropdown-content">
              <Link to="/transactions/availability">Check Availability</Link>
              <Link to="/transactions/issue">Issue Book/Movie</Link>
              <Link to="/transactions/return">Return Book/Movie</Link>
            </div>
          </div>
          
          <div className="navbar-user">
            <span className="user-name">{user.name} ({user.role})</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

