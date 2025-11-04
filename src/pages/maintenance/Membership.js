import React, { useState } from 'react';
import { maintenanceAPI } from '../../services/api';
import './Maintenance.css';

const Membership = () => {
  const [action, setAction] = useState('add');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [membershipData, setMembershipData] = useState(null);

  const [addForm, setAddForm] = useState({
    firstName: '',
    lastName: '',
    contactName: '',
    contactAddress: '',
    aadharCardNo: '',
    startDate: new Date().toISOString().split('T')[0],
    membershipType: '6months'
  });

  const [updateForm, setUpdateForm] = useState({
    membershipNumber: '',
    action: 'extend',
    extensionType: '6months'
  });

  const handleAddChange = (e) => {
    setAddForm({
      ...addForm,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdateChange = (e) => {
    setUpdateForm({
      ...updateForm,
      [e.target.name]: e.target.value
    });
  };

  const handleSearchMembership = async () => {
    if (!updateForm.membershipNumber) {
      setMessage({ type: 'error', text: 'Please enter membership number' });
      return;
    }

    setLoading(true);
    try {
      const response = await maintenanceAPI.getMembershipByNumber(updateForm.membershipNumber);
      setMembershipData(response.data.data);
      setMessage({ type: 'success', text: 'Membership found' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Membership not found' });
      setMembershipData(null);
    }
    setLoading(false);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validate all fields
    if (!addForm.firstName || !addForm.lastName || !addForm.contactName || 
        !addForm.contactAddress || !addForm.aadharCardNo) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    try {
      const response = await maintenanceAPI.addMembership(addForm);
      setMessage({ type: 'success', text: response.data.message });
      // Reset form
      setAddForm({
        firstName: '',
        lastName: '',
        contactName: '',
        contactAddress: '',
        aadharCardNo: '',
        startDate: new Date().toISOString().split('T')[0],
        membershipType: '6months'
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to add membership' });
    }
    setLoading(false);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!updateForm.membershipNumber) {
      setMessage({ type: 'error', text: 'Please enter membership number' });
      return;
    }

    setLoading(true);
    try {
      const response = await maintenanceAPI.updateMembership(
        updateForm.membershipNumber,
        {
          action: updateForm.action,
          extensionType: updateForm.action === 'extend' ? updateForm.extensionType : undefined,
          status: updateForm.action === 'cancel' ? 'cancelled' : undefined
        }
      );
      setMessage({ type: 'success', text: response.data.message });
      // Refresh membership data
      handleSearchMembership();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update membership' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>Membership Management</h1>

      <div className="action-selector">
        <label>
          <input
            type="radio"
            name="action"
            value="add"
            checked={action === 'add'}
            onChange={(e) => setAction(e.target.value)}
          />
          Add New Membership
        </label>
        <label>
          <input
            type="radio"
            name="action"
            value="update"
            checked={action === 'update'}
            onChange={(e) => setAction(e.target.value)}
          />
          Update Membership
        </label>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {action === 'add' ? (
        <form onSubmit={handleAddSubmit} className="maintenance-form">
          <h2>Add New Membership</h2>

          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={addForm.firstName}
                onChange={handleAddChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={addForm.lastName}
                onChange={handleAddChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Contact Name *</label>
            <input
              type="text"
              name="contactName"
              value={addForm.contactName}
              onChange={handleAddChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Contact Address *</label>
            <textarea
              name="contactAddress"
              value={addForm.contactAddress}
              onChange={handleAddChange}
              rows="3"
              required
            />
          </div>

          <div className="form-group">
            <label>Aadhar Card Number *</label>
            <input
              type="text"
              name="aadharCardNo"
              value={addForm.aadharCardNo}
              onChange={handleAddChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                name="startDate"
                value={addForm.startDate}
                onChange={handleAddChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Membership Type *</label>
              <select
                name="membershipType"
                value={addForm.membershipType}
                onChange={handleAddChange}
                required
              >
                <option value="6months">6 Months</option>
                <option value="1year">1 Year</option>
                <option value="2years">2 Years</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Adding...' : 'Add Membership'}
          </button>
        </form>
      ) : (
        <div className="update-section">
          <h2>Update Membership</h2>

          <div className="search-section">
            <div className="form-group">
              <label>Membership Number *</label>
              <div className="input-with-button">
                <input
                  type="text"
                  name="membershipNumber"
                  value={updateForm.membershipNumber}
                  onChange={handleUpdateChange}
                  placeholder="Enter membership number"
                />
                <button onClick={handleSearchMembership} className="btn-secondary" disabled={loading}>
                  Search
                </button>
              </div>
            </div>
          </div>

          {membershipData && (
            <div className="membership-details">
              <h3>Membership Details</h3>
              <div className="details-grid">
                <div><strong>Name:</strong> {membershipData.firstName} {membershipData.lastName}</div>
                <div><strong>Membership Number:</strong> {membershipData.membershipNumber}</div>
                <div><strong>Contact:</strong> {membershipData.contactName}</div>
                <div><strong>Status:</strong> <span className={`status-badge ${membershipData.status}`}>{membershipData.status}</span></div>
                <div><strong>Start Date:</strong> {new Date(membershipData.startDate).toLocaleDateString()}</div>
                <div><strong>End Date:</strong> {new Date(membershipData.endDate).toLocaleDateString()}</div>
              </div>

              <form onSubmit={handleUpdateSubmit} className="maintenance-form">
                <div className="form-group">
                  <label>Action *</label>
                  <select
                    name="action"
                    value={updateForm.action}
                    onChange={handleUpdateChange}
                    required
                  >
                    <option value="extend">Extend Membership</option>
                    <option value="cancel">Cancel Membership</option>
                  </select>
                </div>

                {updateForm.action === 'extend' && (
                  <div className="form-group">
                    <label>Extension Period *</label>
                    <select
                      name="extensionType"
                      value={updateForm.extensionType}
                      onChange={handleUpdateChange}
                      required
                    >
                      <option value="6months">6 Months</option>
                      <option value="1year">1 Year</option>
                      <option value="2years">2 Years</option>
                    </select>
                  </div>
                )}

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Membership'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Membership;

