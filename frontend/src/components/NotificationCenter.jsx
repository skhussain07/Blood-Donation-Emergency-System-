import React, { useContext } from 'react';
import { Toast, Button } from 'react-bootstrap';
import { SocketContext } from '../context/SocketContext';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const NotificationCenter = ({ onAcceptCallback }) => {
  const { toastAlerts, dismissToast } = useContext(SocketContext);
  const { token } = useContext(AuthContext);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleAccept = async (toastId, requestId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const res = await axios.put(`${API_URL}/api/requests/${requestId}/accept`, {}, config);
      if (res.data.success) {
        // Trigger dashboard reload/re-fetch
        if (onAcceptCallback) {
          onAcceptCallback(res.data.data);
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error accepting request.');
    } finally {
      dismissToast(toastId);
    }
  };

  if (toastAlerts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
        width: '100%'
      }}
    >
      {toastAlerts.map((alertItem) => (
        <Toast
          key={alertItem.id}
          onClose={() => dismissToast(alertItem.id)}
          show={true}
          className={`glass-card ${alertItem.type === 'emergency' ? 'alert-flash' : 'glass-card-accent'}`}
          style={{ background: 'rgba(18, 20, 28, 0.95)', borderLeft: alertItem.type === 'emergency' ? '4px solid #ff3355' : '4px solid #00e5ff' }}
        >
          <Toast.Header closeButton={true} className="bg-transparent text-white border-0 py-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className={`me-2 ${alertItem.type === 'emergency' ? 'text-danger' : 'text-info'}`}
              viewBox="0 0 16 16"
            >
              {alertItem.type === 'emergency' ? (
                <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2zM8 1.918l-.797.161A4.002 4.002 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4.002 4.002 0 0 0-3.203-3.92L8 1.917zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5.002 5.002 0 0 1 13 6c0 .88.32 4.2 1.22 6z" />
              ) : (
                <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z" />
              )}
            </svg>
            <strong className="me-auto">
              {alertItem.type === 'emergency' ? 'Critical Emergency Alert' : 'System Update'}
            </strong>
          </Toast.Header>
          <Toast.Body className="text-white pt-0 pb-3">
            <p className="mb-2" style={{ fontSize: '0.9rem' }}>{alertItem.message}</p>
            
            {alertItem.type === 'emergency' && (
              <div className="d-flex gap-2 justify-content-end mt-2">
                <Button
                  size="sm"
                  variant="outline-light"
                  onClick={() => dismissToast(alertItem.id)}
                  style={{ borderRadius: '6px', fontSize: '0.8rem' }}
                >
                  Ignore
                </Button>
                <Button
                  size="sm"
                  className="btn-cyan px-3 py-1"
                  onClick={() => handleAccept(alertItem.id, alertItem.data._id)}
                  style={{ borderRadius: '6px', fontSize: '0.8rem', padding: '2px 8px' }}
                >
                  Accept & Direct
                </Button>
              </div>
            )}

            {alertItem.type === 'accepted' && (
              <div className="mt-2 text-end">
                <Button
                  size="sm"
                  className="btn-cyan py-1 px-3"
                  onClick={() => {
                    dismissToast(alertItem.id);
                    if (onAcceptCallback) onAcceptCallback(alertItem.data);
                  }}
                  style={{ borderRadius: '6px', fontSize: '0.8rem' }}
                >
                  Coordinate
                </Button>
              </div>
            )}
          </Toast.Body>
        </Toast>
      ))}
    </div>
  );
};

export default NotificationCenter;
