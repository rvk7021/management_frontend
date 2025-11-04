import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const MasterMemberships = () => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchMemberships();
  }, []);

  const fetchMemberships = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getMasterMemberships();
      setMemberships(response.data.data);
      if (response.data.count === 0) {
        setMessage({ type: 'success', text: 'No memberships found' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to fetch memberships' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>👥 Master Memberships List</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Complete list of all memberships
      </p>

      {message.text && memberships.length === 0 && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : memberships.length > 0 ? (
        <div className="data-table">
          <div style={{ padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #667eea' }}>
            <strong>Total Memberships: {memberships.length}</strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>Membership No.</th>
                <th>Name</th>
                <th>Contact Name</th>
                <th>Aadhar No.</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {memberships.map((membership) => (
                <tr key={membership._id}>
                  <td>{membership.membershipNumber}</td>
                  <td>{membership.firstName} {membership.lastName}</td>
                  <td>{membership.contactName}</td>
                  <td>{membership.aadharCardNo}</td>
                  <td>{new Date(membership.startDate).toLocaleDateString()}</td>
                  <td>{new Date(membership.endDate).toLocaleDateString()}</td>
                  <td>{membership.membershipType}</td>
                  <td>
                    <span className={`status-badge ${membership.calculatedStatus || membership.status}`}>
                      {membership.calculatedStatus || membership.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
};

export default MasterMemberships;

