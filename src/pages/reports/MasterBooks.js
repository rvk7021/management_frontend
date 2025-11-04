import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const MasterBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getMasterBooks();
      setBooks(response.data.data);
      if (response.data.count === 0) {
        setMessage({ type: 'success', text: 'No books found' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to fetch books' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>📚 Master Books List</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Complete list of all books in the library
      </p>

      {message.text && books.length === 0 && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : books.length > 0 ? (
        <div className="data-table">
          <div style={{ padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #667eea' }}>
            <strong>Total Books: {books.length}</strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Name</th>
                <th>Author</th>
                <th>Category</th>
                <th>Procurement Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.serialNumber}</td>
                  <td>{book.name}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>{new Date(book.procurementDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${book.status}`}>
                      {book.status}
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

export default MasterBooks;

