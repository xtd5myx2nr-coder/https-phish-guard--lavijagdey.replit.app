import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function Notices() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [notices, setNotices] = useState([]);
  const [bookmarked, setBookmarked] = useState(new Set());
  const [search, setSearch] = useState("");

  useEffect(() => {
    API.post("/admin/getnotice", {}).then(r => setNotices(r.data.result || []));
  }, []);

  const handleBookmark = async (notice) => {
    if (bookmarked.has(notice._id)) { toast("Already bookmarked"); return; }
    try {
      await API.post("/student/bookmark", {
        student: user._id, itemType: "notice", itemId: notice._id,
        itemData: { topic: notice.topic, content: notice.content, date: notice.date }
      });
      setBookmarked(prev => new Set([...prev, notice._id]));
      toast.success("Bookmarked!");
    } catch(e) { toast.error("Failed to bookmark"); }
  };

  const filtered = notices.filter(n =>
    n.topic?.toLowerCase().includes(search.toLowerCase()) ||
    n.content?.toLowerCase().includes(search.toLowerCase())
  );

  const forColor = { all:"bg-slate-500/10 border-slate-500/20 text-slate-300", student:"bg-emerald-500/10 border-emerald-500/20 text-emerald-400", faculty:"bg-blue-500/10 border-blue-500/20 text-blue-400" };

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Notices & Announcements</h1>
            <span className="text-xs text-slate-400">{filtered.length} notices</span>
          </div>

          <input className="input-field max-w-sm" placeholder="🔍 Search notices…" value={search} onChange={e=>setSearch(e.target.value)} />

          <div className="grid gap-4">
            {filtered.map((n,i) => (
              <motion.div key={n._id||i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}
                className="glass-card hover:-translate-y-0.5 transition-transform">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-lg">📢</span>
                      <h3 className="font-semibold text-white">{n.topic}</h3>
                      <span className={`badge border ${forColor[n.noticeFor] || forColor.all}`}>
                        {n.noticeFor || "all"}
                      </span>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{n.content}</p>
                    <p className="text-xs text-slate-500 mt-2">📅 {n.date} · By: {n.from}</p>
                  </div>
                  <button onClick={()=>handleBookmark(n)}
                    className={`p-2 rounded-xl transition-all shrink-0 ${bookmarked.has(n._id)?"text-amber-400 bg-amber-500/10":"text-slate-400 hover:text-amber-400 hover:bg-amber-500/10"}`}
                    title="Bookmark">
                    🔖
                  </button>
                </div>
              </motion.div>
            ))}
            {!filtered.length && <div className="glass-card text-center py-16 text-slate-500">No notices found</div>}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
