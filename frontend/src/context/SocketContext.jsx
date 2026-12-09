import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import useAuth from '../hooks/useAuth';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      return undefined;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || '/';
    const client = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    client.on('users:online', (ids) => {
      setOnlineUserIds(Array.isArray(ids) ? ids : []);
    });

    client.on('notification:new', (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    });

    client.on('activity:new', (activity) => {
      setActivityFeed((prev) => [activity, ...prev].slice(0, 30));
    });

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, user]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUserIds,
        notifications,
        setNotifications,
        activityFeed,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used inside SocketProvider');
  }
  return ctx;
}
