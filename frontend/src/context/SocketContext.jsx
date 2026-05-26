import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

// Synthetic premium chime sound utilizing Web Audio API
const playNotificationSound = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // First tone (G5)
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(783.99, audioCtx.currentTime); // G5
    gain1.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.3);

    // Second tone (C6) after 120ms
    setTimeout(() => {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1046.50, audioCtx.currentTime); // C6
      gain2.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.start();
      osc2.stop(audioCtx.currentTime + 0.4);
    }, 120);

  } catch (error) {
    console.warn('Audio Context error playing chime:', error);
  }
};

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [toastAlerts, setToastAlerts] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const socketInstance = io(API_URL);

    socketInstance.on('connect', () => {
      console.log('Connected to WebSocket server');
      socketInstance.emit('join-user', user._id);
    });

    // Listen for Emergency Requests (sent to matching donors)
    socketInstance.on('emergency-request', (data) => {
      console.log('Received Emergency Request:', data);
      playNotificationSound();
      
      // Add request to the top of notifications
      setIncomingRequests((prev) => [data, ...prev]);

      // Add to visible toasts
      const toastId = Date.now();
      setToastAlerts((prev) => [
        ...prev,
        { id: toastId, type: 'emergency', data, message: `CRITICAL: ${data.bloodType} needed at ${data.hospitalName}!` }
      ]);
    });

    // Listen for accepted request (received by patients/requesters)
    socketInstance.on('request-accepted', (data) => {
      console.log('Donor accepted request:', data);
      playNotificationSound();
      
      const toastId = Date.now();
      setToastAlerts((prev) => [
        ...prev,
        { id: toastId, type: 'accepted', data, message: `${data.donorName} accepted your request!` }
      ]);
    });

    // Listen for request status update
    socketInstance.on('request-status-updated', (data) => {
      console.log('Request status updated:', data);
      
      const toastId = Date.now();
      setToastAlerts((prev) => [
        ...prev,
        { id: toastId, type: 'status-change', data, message: `Blood request status updated to: ${data.status}` }
      ]);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const dismissToast = (id) => {
    setToastAlerts((prev) => prev.filter((t) => t.id !== id));
  };

  const clearIncomingRequests = () => {
    setIncomingRequests([]);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        incomingRequests,
        toastAlerts,
        dismissToast,
        clearIncomingRequests,
        setIncomingRequests
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
