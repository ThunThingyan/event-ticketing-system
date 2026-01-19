// src/components/common/AlertMessage.js
import React, { useState, useEffect } from 'react';

const AlertMessage = ({ type, message, onClose, autoClose = true }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setVisible(false);
        if (onClose) onClose();
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  if (!visible) return null;

  const bgColor = type === 'success' ? 'bg-green-100 border-green-500 text-green-800' : 
                 type === 'error' ? 'bg-red-100 border-red-500 text-red-800' : 
                 'bg-blue-100 border-blue-500 text-blue-800';

  return (
    <div className={`border-l-4 p-4 mb-6 rounded ${bgColor}`} role="alert">
      <div className="flex items-center justify-between">
        <p>{message}</p>
        <button 
          onClick={() => {
            setVisible(false);
            if (onClose) onClose();
          }}
          className="text-gray-500 hover:text-gray-800"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span className="sr-only">Close</span>
        </button>
      </div>
    </div>
  );
};

export default AlertMessage;