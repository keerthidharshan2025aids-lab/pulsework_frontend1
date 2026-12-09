import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { useSocket } from '../context/SocketContext';
import { chatService, notificationService, userService } from '../services/api';
import { formatDateTime } from '../utils/formatters';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUserIds, notifications, setNotifications, activityFeed } =
    useSocket();

  const [tab, setTab] = useState('chat');
  const [users, setUsers] = useState([]);
  const [activePeer, setActivePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    userService
      .list()
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
        setUsers(list.filter((u) => u._id !== user?._id));
      })
      .catch(() => {});

    notificationService
      .list()
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.notifications || [];
        setNotifications(list);
      })
      .catch(() => {});
  }, [user?._id, setNotifications]);

  useEffect(() => {
    if (!activePeer) return;
    chatService
      .history(activePeer._id)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.messages || [];
        setMessages(list);
      })
      .catch(() => setMessages([]));
  }, [activePeer]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleIncoming = (msg) => {
      if (
        activePeer &&
        (msg.senderId === activePeer._id || msg.recipientId === activePeer._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on('chat:message', handleIncoming);
    return () => {
      socket.off('chat:message', handleIncoming);
    };
  }, [socket, activePeer]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activePeer || !socket) return;
    const payload = {
      recipientId: activePeer._id,
      content: draft.trim(),
    };
    socket.emit('chat:message', payload);
    setMessages((prev) => [
      ...prev,
      {
        _id: Date.now().toString(),
        senderId: user?._id,
        recipientId: activePeer._id,
        content: draft.trim(),
        createdAt: new Date().toISOString(),
      },
    ]);
    setDraft('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Notifications &amp; Chat
          </h1>
          <p className="text-sm text-slate-500">
            Real-time team messaging, notifications, and workspace activity.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-slate-200 bg-white p-1 self-start">
          {[
            { id: 'chat', label: 'Direct Chat' },
            { id: 'notifications', label: `Notifications (${notifications.length})` },
            { id: 'activity', label: 'Activity Feed' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded ${
                tab === item.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'chat' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white border border-slate-200 rounded-lg overflow-hidden min-h-[420px]">
          {/* Team Members */}
          <div className="border-b md:border-b-0 md:border-r border-slate-200 p-3 space-y-1">
            <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Team Members
            </p>
            {users.length === 0 ? (
              <p className="px-2 py-4 text-xs text-slate-500">No other users available.</p>
            ) : (
              users.map((peer) => {
                const online = onlineUserIds.includes(peer._id);
                const selected = activePeer?._id === peer._id;
                return (
                  <button
                    key={peer._id}
                    onClick={() => setActivePeer(peer)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-left text-sm ${
                      selected
                        ? 'bg-slate-900 text-white'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="truncate font-medium">{peer.name}</span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        online ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                      title={online ? 'Online' : 'Offline'}
                    />
                  </button>
                );
              })
            )}
          </div>

          {/* Conversation */}
          <div className="md:col-span-2 flex flex-col">
            {activePeer ? (
              <>
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">
                    {activePeer.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {onlineUserIds.includes(activePeer._id) ? 'Online' : 'Offline'}
                  </span>
                </div>

                <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-80">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No messages yet. Say hello!
                    </p>
                  ) : (
                    messages.map((m) => {
                      const mine = m.senderId === user?._id;
                      return (
                        <div
                          key={m._id}
                          className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`px-3 py-2 rounded-lg text-sm max-w-xs sm:max-w-sm ${
                              mine
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-100 text-slate-800'
                            }`}
                          >
                            {m.content}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {formatDateTime(m.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-3 border-t border-slate-200 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-sm text-slate-500">
                Select a team member to start chatting.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {notifications.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No notifications yet.</p>
          ) : (
            notifications.map((n, idx) => (
              <div key={n._id || idx} className="px-4 py-3 flex items-center justify-between">
                <p className="text-sm text-slate-800">{n.message || n.title}</p>
                <span className="text-xs text-slate-400">
                  {formatDateTime(n.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'activity' && (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {activityFeed.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No recent workspace activity.</p>
          ) : (
            activityFeed.map((item, idx) => (
              <div key={item._id || idx} className="px-4 py-3 flex items-center justify-between">
                <p className="text-sm text-slate-800">{item.message || item.action}</p>
                <span className="text-xs text-slate-400">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
