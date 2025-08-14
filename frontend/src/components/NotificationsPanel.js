import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle, Share2, AlertCircle, Clock } from 'lucide-react';
import { notificationsAPI } from '../services/api';
import { io } from 'socket.io-client';

const eventIcon = (type) => {
  switch (type) {
    case 'task_shared':
      return <Share2 className="h-4 w-4 text-primary-600" />;
    case 'task_updated':
      return <CheckCircle className="h-4 w-4 text-success-600" />;
    default:
      return <AlertCircle className="h-4 w-4 text-gray-400" />;
  }
};

const NotificationsPanel = () => {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Load recent notifications
    (async () => {
      try {
        const res = await notificationsAPI.list({ limit: 20 });
        setItems(res.data.notifications || []);
      } catch (e) {
        // ignore
      }
    })();

    // Set up socket
    const savedUser = localStorage.getItem('user');
    const user = savedUser ? JSON.parse(savedUser) : null;
    const socket = io(process.env.REACT_APP_API_URL?.replace('/api','') || 'http://localhost:5050', {
      transports: ['websocket'],
      auth: { userId: user?.id },
    });

    socket.on('notification', (payload) => {
      setItems((prev) => [{ ...payload, _id: payload._id || Date.now().toString() }, ...prev].slice(0, 50));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-lg hover:bg-gray-100">
        <Bell className="h-5 w-5 text-gray-600" />
        {items.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-danger-600 text-white text-xs rounded-full px-1">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b flex items-center justify-between">
            <div className="font-medium text-gray-900">Notifications</div>
          </div>
          <div className="max-h-96 overflow-auto">
            {items.length === 0 ? (
              <div className="p-4 text-sm text-gray-500">No notifications</div>
            ) : (
              items.map((n) => (
                <div key={n._id} className="p-3 border-b last:border-b-0 hover:bg-gray-50">
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5">{eventIcon(n.type)}</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{n.title}</div>
                      <div className="text-sm text-gray-600">{n.message}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPanel;