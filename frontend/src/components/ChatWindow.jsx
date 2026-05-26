import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { SocketContext } from '../context/SocketContext';
import { AuthContext } from '../context/AuthContext';
import { Form, Button, InputGroup } from 'react-bootstrap';

const ChatWindow = ({ requestId, recipientId, recipientName }) => {
  const { socket } = useContext(SocketContext);
  const { user, token } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [typedMessage, setTypedMessage] = useState('');
  const chatEndRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch chat history
  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };
        const res = await axios.get(`${API_URL}/api/chat/${requestId}`, config);
        if (res.data.success) {
          setMessages(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching chat history:', error.message);
      }
    };

    if (requestId && token) {
      fetchChatHistory();
    }
  }, [requestId, token]);

  // Listen for socket events
  useEffect(() => {
    if (socket) {
      const handleReceive = (msg) => {
        if (msg.requestId === requestId) {
          setMessages((prev) => {
            // Prevent duplicates
            if (prev.some((m) => m._id === msg._id)) return prev;
            return [...prev, msg];
          });
        }
      };

      const handleSent = (msg) => {
        if (msg.requestId === requestId) {
          setMessages((prev) => {
            if (prev.some((m) => m._id === msg._id)) return prev;
            return [...prev, msg];
          });
        }
      };

      socket.on('receive-message', handleReceive);
      socket.on('message-sent', handleSent);

      return () => {
        socket.off('receive-message', handleReceive);
        socket.off('message-sent', handleSent);
      };
    }
  }, [socket, requestId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!typedMessage.trim() || !socket) return;

    socket.emit('send-message', {
      requestId,
      senderId: user._id,
      recipientId,
      text: typedMessage.trim()
    });

    setTypedMessage('');
  };

  return (
    <div className="glass-card p-3 d-flex flex-column h-100" style={{ minHeight: '380px' }}>
      <div className="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
        <div>
          <span className="text-muted-custom" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Chat Coordination</span>
          <h5 className="mb-0" style={{ color: '#fff' }}>{recipientName || 'Coordinator'}</h5>
        </div>
        <div className="d-flex align-items-center gap-1">
          <span className="donor-pulse" style={{ width: '8px', height: '8px' }}></span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-secondary)' }}>Live Sync</span>
        </div>
      </div>

      {/* Messages list */}
      <div className="chat-messages-container flex-grow-1">
        {messages.length === 0 ? (
          <div className="text-center text-muted-custom my-auto" style={{ fontSize: '0.9rem' }}>
            No messages yet. Send a message to coordinate coordinates/directions.
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender?._id === user._id || msg.sender === user._id;
            return (
              <div
                key={msg._id || idx}
                className={`chat-bubble ${isMe ? 'chat-bubble-sent' : 'chat-bubble-received'}`}
              >
                <div style={{ fontSize: '0.75rem', opacity: 0.75, fontWeight: 'bold' }} className="mb-1">
                  {isMe ? 'You' : msg.sender?.name || 'User'}
                </div>
                <div>{msg.message}</div>
                <div style={{ fontSize: '0.65rem', opacity: 0.6, textAlign: 'right' }} className="mt-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Message input */}
      <Form onSubmit={handleSendMessage} className="mt-auto">
        <InputGroup>
          <Form.Control
            type="text"
            className="form-control-custom bg-dark border-secondary text-white"
            placeholder="Type your message..."
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
          />
          <Button type="submit" className="btn-cyan px-3">
            Send
          </Button>
        </InputGroup>
      </Form>
    </div>
  );
};

export default ChatWindow;
