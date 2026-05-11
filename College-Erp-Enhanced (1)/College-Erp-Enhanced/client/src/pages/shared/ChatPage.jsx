import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import socket from "../../utils/socket";
import API from "../../utils/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { FACULTY_LINKS } from "../faculty/FacultyDashboard";
import { STUDENT_LINKS } from "../student/StudentDashboard";
import { ADMIN_LINKS }   from "../admin/AdminDashboard";

const LINK_MAP = { faculty: FACULTY_LINKS, student: STUDENT_LINKS, admin: ADMIN_LINKS };

export default function ChatPage({ role }) {
  const authData = useSelector(s => s[role]?.authData);
  const user = authData?.result;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [room, setRoom] = useState("general");
  const [rooms] = useState(["general","cs-dept","faculty-lounge","announcements"]);
  const bottomRef = useRef();

  useEffect(() => {
    socket.connect();
    socket.emit("joinRoom", room);
    API.get(`/chat/history/${room}`).then(r => setMessages(r.data.result || [])).catch(() => {});
    socket.on("receiveMessage", (msg) => setMessages(prev => [...prev, msg]));
    return () => { socket.off("receiveMessage"); };
  }, [room]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;
    socket.emit("sendMessage", {
      sender: user?._id, senderName: user?.name, senderRole: role,
      room, message: input.trim()
    });
    setInput("");
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <DashboardLayout role={role} links={LINK_MAP[role] || []} user={user}>
      <div className="h-full flex gap-4">
        {/* Rooms */}
        <div className="w-48 glass-card shrink-0 flex flex-col gap-2 p-3 h-fit">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-2 mb-1">Channels</p>
          {rooms.map(r => (
            <button key={r} onClick={() => setRoom(r)}
              className={`text-left px-3 py-2.5 rounded-xl text-sm transition-all ${room===r?"bg-primary-600/20 text-primary-400 border border-primary-500/20":"text-slate-400 hover:bg-white/10 hover:text-white"}`}>
              # {r}
            </button>
          ))}
        </div>

        {/* Chat */}
        <div className="flex-1 glass-card flex flex-col h-[calc(100vh-160px)]">
          <div className="border-b border-white/10 pb-3 mb-4">
            <h3 className="font-semibold text-white">#{room}</h3>
            <p className="text-xs text-slate-400">Real-time chat</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {messages.map((m, i) => {
              const isMe = m.senderName === user?.name;
              return (
                <motion.div key={i} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}
                  className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {m.senderName?.[0] || "?"}
                  </div>
                  <div className={`max-w-xs lg:max-w-sm ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                    {!isMe && <p className="text-xs text-slate-500 mb-1">{m.senderName} · {m.senderRole}</p>}
                    <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMe ? "bg-primary-600 text-white rounded-tr-sm" : "bg-white/10 text-slate-200 rounded-tl-sm"}`}>
                      {m.message}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{new Date(m.createdAt).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})}</p>
                  </div>
                </motion.div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <div className="flex gap-3 mt-4">
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKey}
              className="input-field flex-1" placeholder={`Message #${room}...`} />
            <button onClick={sendMessage}
              className="btn-primary px-5 shrink-0">Send →</button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
