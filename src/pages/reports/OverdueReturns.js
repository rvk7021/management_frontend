import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const OverdueReturns = () => {
  const [overdueIssues, setOverdueIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchOverdueReturns();
  }, []);

  const fetchOverdueReturns = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getOverdueReturns();
      setOverdueIssues(response.data.data);
      if (response.data.count === 0) {
        setMessage({ type: 'success', text: 'No overdue returns found' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to fetch overdue returns' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>⚠️ Overdue Returns Report</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Items that are past their return date
      </p>

      {message.text && overdueIssues.length === 0 && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : overdueIssues.length > 0 ? (
        <div className="data-table">
          <div style={{ padding: '15px', background: '#fff3cd', borderBottom: '2px solid #ffc107', color: '#856404' }}>
            <strong>⚠️ Total Overdue Items: {overdueIssues.length}</strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>Issue ID</th>
                <th>Item Name</th>
                <th>Item Type</th>
                <th>Membership No.</th>
                <th>Member Contact</th>
                <th>Issue Date</th>
                <th>Expected Return</th>
                <th>Days Overdue</th>
                <th>Fine (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {overdueIssues.map((issue) => (
                <tr key={issue._id} style={{ background: '#fff3cd' }}>
                  <td>{issue.issueId}</td>
                  <td>{issue.itemName}</td>
                  <td><span className="status-badge">{issue.itemType}</span></td>
                  <td>{issue.membershipNumber}</td>
                  <td>{issue.membershipDetails?.contactName || 'N/A'}</td>
                  <td>{new Date(issue.issueDate).toLocaleDateString()}</td>
                  <td>{new Date(issue.returnDate).toLocaleDateString()}</td>
                  <td style={{ color: '#c33', fontWeight: 'bold' }}>{issue.daysOverdue}</td>
                  <td style={{ color: '#c33', fontWeight: 'bold' }}>₹{issue.fine}</td>
                  <td>
                    <span className="status-badge" style={{ background: '#f8d7da', color: '#721c24' }}>
                      {issue.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '15px', background: '#f8f9fa', borderTop: '2px solid #667eea' }}>
            <strong>Total Fine Amount: ₹{overdueIssues.reduce((sum, issue) => sum + issue.fine, 0)}</strong>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default OverdueReturns;

