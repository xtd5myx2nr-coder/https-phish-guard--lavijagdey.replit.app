import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "../student/StudentDashboard";
import { ADMIN_LINKS } from "../admin/AdminDashboard";
import API from "../../utils/api";
import toast from "react-hot-toast";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const SLOTS = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00"];
const LINK_MAP = { student: STUDENT_LINKS, admin: ADMIN_LINKS };

export default function Timetable({ role }) {
  const { authData } = useSelector(s => s[role]);
  const user = authData?.result;
  const [timetable, setTimetable] = useState(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});

  const filter = { department: user?.department, year: user?.year || 1, section: user?.section || "A" };

  useEffect(() => {
    API.post("/timetable/get", filter).then(r => {
      const tt = r.data.result;
      if (tt) { setTimetable(tt); buildDraft(tt); }
      else { setTimetable(null); }
    }).catch(() => {});
  }, []);

  const buildDraft = (tt) => {
    const d = {};
    DAYS.forEach(day => {
      const dayData = tt?.schedule?.find(s => s.day === day);
      SLOTS.forEach(time => {
        const slot = dayData?.slots?.find(s => s.time === time);
        d[`${day}-${time}`] = slot ? `${slot.subject}|${slot.faculty}|${slot.room}` : "";
      });
    });
    setDraft(d);
  };

  const handleSave = async () => {
    const schedule = DAYS.map(day => ({
      day,
      slots: SLOTS.map(time => {
        const val = draft[`${day}-${time}`];
        if (!val) return null;
        const [subject, faculty, room] = val.split("|");
        return { time, subject, faculty, room };
      }).filter(Boolean)
    })).filter(d => d.slots.length > 0);

    try {
      await API.post("/timetable/save", { ...filter, schedule });
      toast.success("Timetable saved!");
      setEditing(false);
      API.post("/timetable/get", filter).then(r => setTimetable(r.data.result));
    } catch(e) { toast.error("Save failed"); }
  };

  const today = DAYS[new Date().getDay()-1];

  return (
    <DashboardLayout role={role} links={LINK_MAP[role] || STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-white">Timetable</h1>
              <p className="text-slate-400 text-sm">{user?.department} · Year {user?.year || 1} · Section {user?.section || "A"}</p>
            </div>
            {role === "admin" && (
              <div className="flex gap-2">
                {editing
                  ? <><button onClick={handleSave} className="btn-primary">Save ✓</button><button onClick={()=>{setEditing(false);if(timetable)buildDraft(timetable);}} className="btn-ghost">Cancel</button></>
                  : <button onClick={()=>setEditing(true)} className="btn-ghost">✏️ Edit</button>
                }
              </div>
            )}
          </div>

          <div className="glass-card overflow-x-auto p-0">
            <table className="w-full text-xs min-w-[700px]">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-slate-400 font-semibold w-24">Time</th>
                  {DAYS.map(d => (
                    <th key={d} className={`px-3 py-3 text-center font-semibold ${d===today?"text-primary-400":"text-slate-400"}`}>
                      <span className="block">{d.slice(0,3)}</span>
                      {d===today && <span className="block text-xs text-primary-500 font-normal mt-0.5">Today</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SLOTS.map(time => (
                  <tr key={time} className="border-b border-white/5 hover:bg-white/3">
                    <td className="px-4 py-2.5 font-mono text-slate-400 shrink-0">{time}</td>
                    {DAYS.map(day => {
                      const key = `${day}-${time}`;
                      const val = draft[key] || "";
                      const [subject,faculty,room] = val.split("|");
                      const isToday = day === today;

                      return (
                        <td key={day} className={`px-2 py-2 text-center ${isToday?"bg-primary-600/5":""}`}>
                          {editing ? (
                            <input className="w-full text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-slate-300 focus:outline-none focus:border-primary-500"
                              placeholder="Sub|Faculty|Room"
                              value={val}
                              onChange={e => setDraft({...draft, [key]: e.target.value})}
                            />
                          ) : subject ? (
                            <motion.div initial={{opacity:0}} animate={{opacity:1}}
                              className={`rounded-lg p-1.5 ${isToday?"bg-primary-600/20 border border-primary-500/20":"bg-white/5 border border-white/5"}`}>
                              <p className="font-semibold text-white leading-tight">{subject}</p>
                              {faculty && <p className="text-slate-400 truncate">{faculty}</p>}
                              {room    && <p className="text-slate-500">Room: {room}</p>}
                            </motion.div>
                          ) : (
                            <span className="text-slate-700">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!timetable && !editing && (
            <div className="glass-card text-center py-12 text-slate-500">
              <p className="text-2xl mb-2">📅</p>
              <p>No timetable available yet</p>
            </div>
          )}
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
