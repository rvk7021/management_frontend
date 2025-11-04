import React, { useState } from 'react';
import { transactionsAPI, maintenanceAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const IssueBook = () => {
  const [itemType, setItemType] = useState('book');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [itemData, setItemData] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const fifteenDaysLater = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [issueForm, setIssueForm] = useState({
    membershipNumber: '',
    serialNumber: '',
    issueDate: today,
    returnDate: fifteenDaysLater,
    remarks: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // If issue date changes, update return date automatically
    if (name === 'issueDate') {
      const newIssueDate = new Date(value);
      const newReturnDate = new Date(newIssueDate);
      newReturnDate.setDate(newReturnDate.getDate() + 15);
      
      setIssueForm({
        ...issueForm,
        issueDate: value,
        returnDate: newReturnDate.toISOString().split('T')[0]
      });
    } else {
      setIssueForm({
        ...issueForm,
        [name]: value
      });
    }
  };

  const handleSearchItem = async () => {
    if (!issueForm.serialNumber) {
      setMessage({ type: 'error', text: 'Please enter serial number' });
      return;
    }

    setLoading(true);
    try {
      const response = itemType === 'book'
        ? await maintenanceAPI.getBookBySerial(issueForm.serialNumber)
        : await maintenanceAPI.getMovieBySerial(issueForm.serialNumber);
      
      const data = response.data.data;
      setItemData(data);
      setMessage({ type: 'success', text: `${itemType} found: ${data.name}` });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || `${itemType} not found` });
      setItemData(null);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validate required fields
    if (!issueForm.membershipNumber || !issueForm.serialNumber) {
      setMessage({ type: 'error', text: 'Membership number and serial number are required' });
      return;
    }

    if (!itemData) {
      setMessage({ type: 'error', text: 'Please search for the item first' });
      return;
    }

    // Validate issue date cannot be lesser than today
    const issueDate = new Date(issueForm.issueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (issueDate < today) {
      setMessage({ type: 'error', text: 'Issue date cannot be earlier than today' });
      return;
    }

    // Validate return date is not greater than 15 days from issue date
    const returnDate = new Date(issueForm.returnDate);
    const maxReturnDate = new Date(issueDate);
    maxReturnDate.setDate(maxReturnDate.getDate() + 15);

    if (returnDate > maxReturnDate) {
      setMessage({ type: 'error', text: 'Return date cannot be more than 15 days from issue date' });
      return;
    }

    setLoading(true);
    try {
      const response = await transactionsAPI.issueBook({
        membershipNumber: issueForm.membershipNumber,
        itemType,
        serialNumber: issueForm.serialNumber,
        issueDate: issueForm.issueDate,
        returnDate: issueForm.returnDate,
        remarks: issueForm.remarks
      });
      
      setMessage({ type: 'success', text: response.data.message });
      
      // Reset form
      setIssueForm({
        membershipNumber: '',
        serialNumber: '',
        issueDate: today,
        returnDate: fifteenDaysLater,
        remarks: ''
      });
      setItemData(null);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to issue item' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>Issue Book/Movie</h1>

      <div className="action-selector">
        <label>
          <input
            type="radio"
            name="itemType"
            value="book"
            checked={itemType === 'book'}
            onChange={(e) => setItemType(e.target.value)}
          />
          Book
        </label>
        <label>
          <input
            type="radio"
            name="itemType"
            value="movie"
            checked={itemType === 'movie'}
            onChange={(e) => setItemType(e.target.value)}
          />
          Movie
        </label>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="maintenance-form">
        <h2>Issue {itemType === 'book' ? 'Book' : 'Movie'}</h2>

        <div className="form-group">
          <label>Membership Number *</label>
          <input
            type="text"
            name="membershipNumber"
            value={issueForm.membershipNumber}
            onChange={handleChange}
            placeholder="Enter membership number"
            required
          />
        </div>

        <div className="form-group">
          <label>Serial Number *</label>
          <div className="input-with-button">
            <input
              type="text"
              name="serialNumber"
              value={issueForm.serialNumber}
              onChange={handleChange}
              placeholder="Enter serial number"
              required
            />
            <button type="button" onClick={handleSearchItem} className="btn-secondary" disabled={loading}>
              Search
            </button>
          </div>
        </div>

        {itemData && (
          <div className="membership-details">
            <h3>{itemType === 'book' ? 'Book' : 'Movie'} Details</h3>
            <div className="details-grid">
              <div><strong>Name:</strong> {itemData.name}</div>
              <div><strong>{itemType === 'book' ? 'Author' : 'Director'}:</strong> {itemData.author}</div>
              <div><strong>Category:</strong> {itemData.category}</div>
              <div><strong>Status:</strong> <span className={`status-badge ${itemData.status}`}>{itemData.status}</span></div>
            </div>
          </div>
        )}

        <div className="form-group">
          <label>{itemType === 'book' ? 'Author' : 'Director'} (Auto-populated)</label>
          <input
            type="text"
            value={itemData?.author || ''}
            disabled
            style={{ background: '#f0f0f0' }}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Issue Date *</label>
            <input
              type="date"
              name="issueDate"
              value={issueForm.issueDate}
              onChange={handleChange}
              min={today}
              required
            />
            <small style={{ color: '#666' }}>Cannot be earlier than today</small>
          </div>

          <div className="form-group">
            <label>Return Date *</label>
            <input
              type="date"
              name="returnDate"
              value={issueForm.returnDate}
              onChange={handleChange}
              max={new Date(new Date(issueForm.issueDate).getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
              required
            />
            <small style={{ color: '#666' }}>Max 15 days from issue date</small>
          </div>
        </div>

        <div className="form-group">
          <label>Remarks (Optional)</label>
          <textarea
            name="remarks"
            value={issueForm.remarks}
            onChange={handleChange}
            rows="3"
            placeholder="Enter any remarks"
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading || !itemData}>
          {loading ? 'Issuing...' : 'Issue Item'}
        </button>
      </form>
    </div>
  );
};

export default IssueBook;

