import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import socket from "../../utils/socket";

export default function NotificationBell() {
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    socket.connect();
    socket.on("newNotification", (n) => {
      setNotifs(prev => [n, ...prev].slice(0, 10));
      setUnread(u => u + 1);
    });
    return () => socket.off("newNotification");
  }, []);

  const handleOpen = () => { setOpen(!open); if (open === false) setUnread(0); };

  return (
    <div className="relative">
      <button onClick={handleOpen} className="relative p-2 rounded-xl hover:bg-white/10 transition-colors">
        <span className="text-xl">🔔</span>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity:0, y:8, scale:0.95 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:8, scale:0.95 }}
            className="absolute right-0 top-12 w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-white/10">
              <h3 className="font-semibold text-sm">Notifications</h3>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notifs.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No notifications yet</p>
              ) : notifs.map((n, i) => (
                <div key={i} className="p-3 border-b border-white/5 hover:bg-white/5 transition-colors">
                  <p className="text-sm font-medium text-slate-200">{n.title || n.topic}</p>
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message || n.content}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
