import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const MasterMovies = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const response = await reportsAPI.getMasterMovies();
      setMovies(response.data.data);
      if (response.data.count === 0) {
        setMessage({ type: 'success', text: 'No movies found' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to fetch movies' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>🎬 Master Movies List</h1>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Complete list of all movies in the library
      </p>

      {message.text && movies.length === 0 && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : movies.length > 0 ? (
        <div className="data-table">
          <div style={{ padding: '15px', background: '#f8f9fa', borderBottom: '2px solid #667eea' }}>
            <strong>Total Movies: {movies.length}</strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>Serial Number</th>
                <th>Name</th>
                <th>Director</th>
                <th>Category</th>
                <th>Procurement Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((movie) => (
                <tr key={movie._id}>
                  <td>{movie.serialNumber}</td>
                  <td>{movie.name}</td>
                  <td>{movie.author}</td>
                  <td>{movie.category}</td>
                  <td>{new Date(movie.procurementDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${movie.status}`}>
                      {movie.status}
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

export default MasterMovies;

