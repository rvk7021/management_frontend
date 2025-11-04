import React, { useState } from 'react';
import { transactionsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const Availability = () => {
  const [itemType, setItemType] = useState('book');
  const [searchBy, setSearchBy] = useState('name');
  const [searchValue, setSearchValue] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!searchValue) {
      setMessage({ type: 'error', text: 'Please provide a search value' });
      return;
    }

    setLoading(true);
    try {
      const response = await transactionsAPI.checkAvailability({
        itemType,
        searchBy,
        searchValue
      });
      
      if (response.data.count === 0) {
        setMessage({ type: 'error', text: 'No available items found matching your criteria' });
        setResults([]);
      } else {
        setResults(response.data.data);
        setMessage({ type: 'success', text: `Found ${response.data.count} available ${itemType}(s)` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Search failed' });
      setResults([]);
    }
    setLoading(false);
  };

  const handleReset = () => {
    setSearchValue('');
    setResults([]);
    setSelectedItem(null);
    setMessage({ type: '', text: '' });
  };

  return (
    <div className="maintenance-container">
      <h1>Check Book/Movie Availability</h1>

      <div className="maintenance-form">
        <h2>Search Criteria</h2>

        <div className="form-group">
          <label>Item Type *</label>
          <div className="radio-group">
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
        </div>

        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label>Search By *</label>
            <select
              value={searchBy}
              onChange={(e) => setSearchBy(e.target.value)}
              required
            >
              <option value="name">Name</option>
              <option value="author">{itemType === 'book' ? 'Author' : 'Director'}</option>
              <option value="category">Category</option>
            </select>
          </div>

          <div className="form-group">
            <label>Search Value *</label>
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={`Enter ${searchBy} to search`}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary">
              Reset
            </button>
          </div>
        </form>
      </div>

      {message.text && (
        <div className={`message ${message.type}`} style={{ marginTop: '20px' }}>
          {message.text}
        </div>
      )}

      {results.length > 0 && (
        <div className="data-table">
          <h2>Search Results</h2>
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Name</th>
                <th>{itemType === 'book' ? 'Author' : 'Director'}</th>
                <th>Category</th>
                <th>Status</th>
                <th>Select</th>
              </tr>
            </thead>
            <tbody>
              {results.map((item) => (
                <tr key={item._id}>
                  <td>{item.serialNumber}</td>
                  <td>{item.name}</td>
                  <td>{item.author}</td>
                  <td>{item.category}</td>
                  <td>
                    <span className={`status-badge ${item.status}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <input
                      type="radio"
                      name="selectedItem"
                      checked={selectedItem?._id === item._id}
                      onChange={() => setSelectedItem(item)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {selectedItem && (
            <div className="membership-details" style={{ marginTop: '20px' }}>
              <h3>Selected Item Details</h3>
              <div className="details-grid">
                <div><strong>Serial Number:</strong> {selectedItem.serialNumber}</div>
                <div><strong>Name:</strong> {selectedItem.name}</div>
                <div><strong>{itemType === 'book' ? 'Author' : 'Director'}:</strong> {selectedItem.author}</div>
                <div><strong>Category:</strong> {selectedItem.category}</div>
                <div><strong>Status:</strong> <span className={`status-badge ${selectedItem.status}`}>{selectedItem.status}</span></div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Availability;

