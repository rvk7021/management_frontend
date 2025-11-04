import React, { useState } from 'react';
import { maintenanceAPI } from '../../services/api';
import './Maintenance.css';

const Books = () => {
  const [action, setAction] = useState('add');
  const [itemType, setItemType] = useState('book');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [itemData, setItemData] = useState(null);

  const [addForm, setAddForm] = useState({
    name: '',
    author: '',
    category: '',
    procurementDate: new Date().toISOString().split('T')[0]
  });

  const [updateForm, setUpdateForm] = useState({
    serialNumber: '',
    name: '',
    author: '',
    category: '',
    status: '',
    procurementDate: ''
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

  const handleSearchItem = async () => {
    if (!updateForm.serialNumber) {
      setMessage({ type: 'error', text: 'Please enter serial number' });
      return;
    }

    setLoading(true);
    try {
      const response = itemType === 'book'
        ? await maintenanceAPI.getBookBySerial(updateForm.serialNumber)
        : await maintenanceAPI.getMovieBySerial(updateForm.serialNumber);
      
      const data = response.data.data;
      setItemData(data);
      setUpdateForm({
        serialNumber: data.serialNumber,
        name: data.name,
        author: data.author,
        category: data.category,
        status: data.status,
        procurementDate: new Date(data.procurementDate).toISOString().split('T')[0]
      });
      setMessage({ type: 'success', text: `${itemType} found` });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || `${itemType} not found` });
      setItemData(null);
    }
    setLoading(false);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validate all fields
    if (!addForm.name || !addForm.author || !addForm.category || !addForm.procurementDate) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    try {
      const response = itemType === 'book'
        ? await maintenanceAPI.addBook(addForm)
        : await maintenanceAPI.addMovie(addForm);
      
      setMessage({ type: 'success', text: response.data.message });
      // Reset form
      setAddForm({
        name: '',
        author: '',
        category: '',
        procurementDate: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || `Failed to add ${itemType}` });
    }
    setLoading(false);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!updateForm.serialNumber) {
      setMessage({ type: 'error', text: 'Please search for an item first' });
      return;
    }

    // Validate all fields
    if (!updateForm.name || !updateForm.author || !updateForm.category || !updateForm.procurementDate) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setLoading(true);
    try {
      const response = itemType === 'book'
        ? await maintenanceAPI.updateBook(updateForm.serialNumber, updateForm)
        : await maintenanceAPI.updateMovie(updateForm.serialNumber, updateForm);
      
      setMessage({ type: 'success', text: response.data.message });
      // Refresh item data
      handleSearchItem();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || `Failed to update ${itemType}` });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>Books & Movies Management</h1>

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

      <div className="action-selector">
        <label>
          <input
            type="radio"
            name="action"
            value="add"
            checked={action === 'add'}
            onChange={(e) => setAction(e.target.value)}
          />
          Add New {itemType === 'book' ? 'Book' : 'Movie'}
        </label>
        <label>
          <input
            type="radio"
            name="action"
            value="update"
            checked={action === 'update'}
            onChange={(e) => setAction(e.target.value)}
          />
          Update {itemType === 'book' ? 'Book' : 'Movie'}
        </label>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {action === 'add' ? (
        <form onSubmit={handleAddSubmit} className="maintenance-form">
          <h2>Add New {itemType === 'book' ? 'Book' : 'Movie'}</h2>

          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={addForm.name}
              onChange={handleAddChange}
              required
            />
          </div>

          <div className="form-group">
            <label>{itemType === 'book' ? 'Author' : 'Director'} *</label>
            <input
              type="text"
              name="author"
              value={addForm.author}
              onChange={handleAddChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <input
                type="text"
                name="category"
                value={addForm.category}
                onChange={handleAddChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Procurement Date *</label>
              <input
                type="date"
                name="procurementDate"
                value={addForm.procurementDate}
                onChange={handleAddChange}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Adding...' : `Add ${itemType === 'book' ? 'Book' : 'Movie'}`}
          </button>
        </form>
      ) : (
        <div className="update-section">
          <h2>Update {itemType === 'book' ? 'Book' : 'Movie'}</h2>

          <div className="search-section">
            <div className="form-group">
              <label>Serial Number *</label>
              <div className="input-with-button">
                <input
                  type="text"
                  name="serialNumber"
                  value={updateForm.serialNumber}
                  onChange={handleUpdateChange}
                  placeholder="Enter serial number"
                />
                <button onClick={handleSearchItem} className="btn-secondary" disabled={loading}>
                  Search
                </button>
              </div>
            </div>
          </div>

          {itemData && (
            <form onSubmit={handleUpdateSubmit} className="maintenance-form">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={updateForm.name}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>{itemType === 'book' ? 'Author' : 'Director'} *</label>
                <input
                  type="text"
                  name="author"
                  value={updateForm.author}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <input
                    type="text"
                    name="category"
                    value={updateForm.category}
                    onChange={handleUpdateChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={updateForm.status}
                    onChange={handleUpdateChange}
                    required
                  >
                    <option value="available">Available</option>
                    <option value="issued">Issued</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Procurement Date *</label>
                <input
                  type="date"
                  name="procurementDate"
                  value={updateForm.procurementDate}
                  onChange={handleUpdateChange}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Updating...' : `Update ${itemType === 'book' ? 'Book' : 'Movie'}`}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default Books;

