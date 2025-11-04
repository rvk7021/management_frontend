import React, { useState, useEffect } from 'react';
import { authAPI } from '../../services/api';
import './Maintenance.css';

const Users = () => {
  const [action, setAction] = useState('new');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  const [updateUserForm, setUpdateUserForm] = useState({
    userId: '',
    name: '',
    email: '',
    role: '',
    isActive: true
  });

  useEffect(() => {
    if (action === 'existing') {
      fetchUsers();
    }
  }, [action]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authAPI.getAllUsers();
      setUsers(response.data.data);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch users' });
    }
    setLoading(false);
  };

  const handleNewUserChange = (e) => {
    setNewUserForm({
      ...newUserForm,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateUserChange = (e) => {
    setUpdateUserForm({
      ...updateUserForm,
      [e.target.name]: e.target.value
    });
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setUpdateUserForm({
      userId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
  };

  const handleNewUserSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validate name is mandatory
    if (!newUserForm.name) {
      setMessage({ type: 'error', text: 'Name is mandatory' });
      return;
    }

    if (!newUserForm.email || !newUserForm.password) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.register(newUserForm);
      setMessage({ type: 'success', text: 'User created successfully' });
      // Reset form
      setNewUserForm({
        name: '',
        email: '',
        password: '',
        role: 'user'
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to create user' });
    }
    setLoading(false);
  };

  const handleUpdateUserSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!selectedUser) {
      setMessage({ type: 'error', text: 'Please select a user first' });
      return;
    }

    if (!updateUserForm.name) {
      setMessage({ type: 'error', text: 'Name is mandatory' });
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.updateUser(updateUserForm.userId, {
        name: updateUserForm.name,
        email: updateUserForm.email,
        role: updateUserForm.role,
        isActive: updateUserForm.isActive
      });
      setMessage({ type: 'success', text: 'User updated successfully' });
      fetchUsers(); // Refresh list
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update user' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>User Management</h1>

      <div className="action-selector">
        <label>
          <input
            type="radio"
            name="action"
            value="new"
            checked={action === 'new'}
            onChange={(e) => setAction(e.target.value)}
          />
          New User
        </label>
        <label>
          <input
            type="radio"
            name="action"
            value="existing"
            checked={action === 'existing'}
            onChange={(e) => setAction(e.target.value)}
          />
          Existing User
        </label>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {action === 'new' ? (
        <form onSubmit={handleNewUserSubmit} className="maintenance-form">
          <h2>Create New User</h2>

          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={newUserForm.name}
              onChange={handleNewUserChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={newUserForm.email}
              onChange={handleNewUserChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              value={newUserForm.password}
              onChange={handleNewUserChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Role *</label>
            <select
              name="role"
              value={newUserForm.role}
              onChange={handleNewUserChange}
              required
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create User'}
          </button>
        </form>
      ) : (
        <div className="update-section">
          <h2>Update Existing User</h2>

          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td><span className={`status-badge ${user.role}`}>{user.role}</span></td>
                    <td><span className={`status-badge ${user.isActive ? 'active' : 'cancelled'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span></td>
                    <td>
                      <button 
                        onClick={() => handleUserSelect(user)} 
                        className="btn-secondary"
                        style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                      >
                        Select
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedUser && (
            <form onSubmit={handleUpdateUserSubmit} className="maintenance-form" style={{ marginTop: '30px' }}>
              <h3>Update User: {selectedUser.name}</h3>

              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={updateUserForm.name}
                  onChange={handleUpdateUserChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={updateUserForm.email}
                  onChange={handleUpdateUserChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Role *</label>
                  <select
                    name="role"
                    value={updateUserForm.role}
                    onChange={handleUpdateUserChange}
                    required
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    name="isActive"
                    value={updateUserForm.isActive}
                    onChange={handleUpdateUserChange}
                    required
                  >
                    <option value={true}>Active</option>
                    <option value={false}>Inactive</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Updating...' : 'Update User'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default Users;

