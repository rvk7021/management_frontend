import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const ActiveIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  const fetchActiveIssues = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getActiveIssues();
      setIssues(response.data.data);
      if (response.data.count === 0) {
        setMessage({ type: 'success', text: 'No active issues found' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to fetch active issues' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>📖 Active Issues Report</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Currently issued books and movies
      </p>

      {message.text && issues.length === 0 && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : issues.length > 0 ? (
        <div className="data-table">
          <div style={{ padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #667eea' }}>
            <strong>Total Active Issues: {issues.length}</strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Item Name</th>
                <th>Item Type</th>
                <th>Membership No.</th>
                <th>Member Name</th>
                <th>Issue Date</th>
                <th>Return Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td>{issue.issueId}</td>
                  <td>{issue.itemName}</td>
                  <td><span className="status-badge">{issue.itemType}</span></td>
                  <td>{issue.membershipNumber}</td>
                  <td>{issue.membershipDetails ? `${issue.membershipDetails.firstName} ${issue.membershipDetails.lastName}` : 'N/A'}</td>
                  <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                  <td>{new Date(issue.returnDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${issue.status}`}>
                      {issue.status}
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

export default ActiveIssues;

