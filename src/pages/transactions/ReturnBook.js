import React, { useState } from 'react';
import { transactionsAPI } from '../../services/api';
import '../maintenance/Maintenance.css';

const ReturnBook = () => {
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [returnData, setReturnData] = useState(null);
  const [showFinePayment, setShowFinePayment] = useState(false);

  const [returnForm, setReturnForm] = useState({
    serialNumber: '',
    actualReturnDate: new Date().toISOString().split('T')[0]
  });

  const [fineForm, setFineForm] = useState({
    finePaid: false,
    remarks: ''
  });

  const handleChange = (e) => {
    setReturnForm({
      ...returnForm,
      [e.target.name]: e.target.value
    });
  };

  const handleFineChange = (e) => {
    const { name, type, checked, value } = e.target;
    setFineForm({
      ...fineForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    // Validate serial number is mandatory
    if (!returnForm.serialNumber) {
      setMessage({ type: 'error', text: 'Serial number is mandatory' });
      return;
    }

    setLoading(true);
    try {
      const response = await transactionsAPI.returnBook({
        serialNumber: returnForm.serialNumber,
        actualReturnDate: returnForm.actualReturnDate
      });
      
      const data = response.data;
      
      if (data.requiresFinePay) {
        // Show fine payment section
        setShowFinePayment(true);
        setReturnData(data.data);
        setMessage({ 
          type: 'error', 
          text: `Fine of ₹${data.data.fine} is pending. Please pay the fine to complete the return.` 
        });
      } else {
        // Return completed successfully
        setMessage({ type: 'success', text: data.message });
        setReturnForm({
          serialNumber: '',
          actualReturnDate: new Date().toISOString().split('T')[0]
        });
        setReturnData(data.data);
        setShowFinePayment(false);
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to process return' });
    }
    setLoading(false);
  };

  const handleFinePaymentSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!returnData) {
      setMessage({ type: 'error', text: 'No return data available' });
      return;
    }

    // Validate fine is paid
    if (returnData.fine > 0 && !fineForm.finePaid) {
      setMessage({ type: 'error', text: 'Please confirm fine payment by checking the checkbox' });
      return;
    }

    setLoading(true);
    try {
      const response = await transactionsAPI.payFine({
        issueId: returnData.issueId,
        finePaid: fineForm.finePaid,
        remarks: fineForm.remarks
      });
      
      setMessage({ type: 'success', text: response.data.message });
      
      // Reset forms
      setReturnForm({
        serialNumber: '',
        actualReturnDate: new Date().toISOString().split('T')[0]
      });
      setFineForm({
        finePaid: false,
        remarks: ''
      });
      setReturnData(null);
      setShowFinePayment(false);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to process fine payment' });
    }
    setLoading(false);
  };

  return (
    <div className="maintenance-container">
      <h1>Return Book/Movie</h1>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      {!showFinePayment ? (
        <form onSubmit={handleReturnSubmit} className="maintenance-form">
          <h2>Return Item</h2>

          <div className="form-group">
            <label>Serial Number *</label>
            <input
              type="text"
              name="serialNumber"
              value={returnForm.serialNumber}
              onChange={handleChange}
              placeholder="Enter serial number of the item"
              required
            />
          </div>

          {returnData && !showFinePayment && (
            <div className="membership-details">
              <h3>Item Details</h3>
              <div className="details-grid">
                <div><strong>Item Name:</strong> {returnData.itemName}</div>
                <div><strong>Author:</strong> {returnData.authorName}</div>
                <div><strong>Issue Date:</strong> {new Date(returnData.issueDate).toLocaleDateString()}</div>
                <div><strong>Expected Return Date:</strong> {new Date(returnData.returnDate).toLocaleDateString()}</div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Actual Return Date *</label>
            <input
              type="date"
              name="actualReturnDate"
              value={returnForm.actualReturnDate}
              onChange={handleChange}
              required
            />
            <small style={{ color: '#666' }}>Can be edited to earlier or later date</small>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Processing...' : 'Confirm Return'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleFinePaymentSubmit} className="maintenance-form">
          <h2>Pay Fine</h2>

          {returnData && (
            <>
              <div className="membership-details">
                <h3>Issue Details</h3>
                <div className="details-grid">
                  <div><strong>Item Name:</strong> {returnData.itemName}</div>
                  <div><strong>Author:</strong> {returnData.authorName}</div>
                  <div><strong>Serial Number:</strong> {returnData.serialNumber}</div>
                  <div><strong>Issue Date:</strong> {new Date(returnData.issueDate).toLocaleDateString()}</div>
                  <div><strong>Expected Return Date:</strong> {new Date(returnData.returnDate).toLocaleDateString()}</div>
                  <div><strong>Actual Return Date:</strong> {new Date(returnData.actualReturnDate).toLocaleDateString()}</div>
                  <div><strong>Days Overdue:</strong> {returnData.daysLate || Math.ceil((new Date(returnData.actualReturnDate) - new Date(returnData.returnDate)) / (1000 * 60 * 60 * 24))}</div>
                  <div><strong>Fine Amount:</strong> <span style={{ color: '#c33', fontWeight: 'bold', fontSize: '1.2rem' }}>₹{returnData.fine}</span></div>
                </div>
              </div>

              {returnData.fine > 0 ? (
                <>
                  <div className="form-group">
                    <div className="checkbox-group">
                      <input
                        type="checkbox"
                        name="finePaid"
                        checked={fineForm.finePaid}
                        onChange={handleFineChange}
                        required
                      />
                      <label>Fine Paid (₹{returnData.fine}) *</label>
                    </div>
                    <small style={{ color: '#c33', marginTop: '5px', display: 'block' }}>
                      You must check this box to confirm fine payment before completing the return
                    </small>
                  </div>

                  <div className="form-group">
                    <label>Remarks (Optional)</label>
                    <textarea
                      name="remarks"
                      value={fineForm.remarks}
                      onChange={handleFineChange}
                      rows="3"
                      placeholder="Enter any remarks about the fine payment"
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={loading || !fineForm.finePaid}>
                    {loading ? 'Processing...' : 'Confirm Fine Payment & Complete Return'}
                  </button>
                </>
              ) : (
                <>
                  <div className="message success">
                    <strong>No fine to pay!</strong> You can complete the return transaction.
                  </div>

                  <div className="form-group">
                    <label>Remarks (Optional)</label>
                    <textarea
                      name="remarks"
                      value={fineForm.remarks}
                      onChange={handleFineChange}
                      rows="3"
                      placeholder="Enter any remarks"
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Processing...' : 'Complete Return'}
                  </button>
                </>
              )}

              <button 
                type="button" 
                onClick={() => {
                  setShowFinePayment(false);
                  setReturnData(null);
                  setFineForm({ finePaid: false, remarks: '' });
                  setMessage({ type: '', text: '' });
                }} 
                className="btn-secondary" 
                style={{ marginTop: '10px', width: '100%' }}
              >
                Cancel
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
};

export default ReturnBook;

