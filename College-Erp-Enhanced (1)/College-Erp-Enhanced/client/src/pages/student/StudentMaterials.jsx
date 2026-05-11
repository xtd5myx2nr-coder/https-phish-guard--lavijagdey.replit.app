import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function StudentMaterials() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [materials, setMaterials] = useState([]);
  const [search, setSearch] = useState("");
  const [bookmarked, setBookmarked] = useState(new Set());

  useEffect(() => {
    if (!user) return;
    API.post("/faculty/getmaterials", { department: user.department, year: user.year })
      .then(r => setMaterials(r.data.result || []));
  }, [user]);

  const handleBookmark = async (m) => {
    if (bookmarked.has(m._id)) { toast("Already bookmarked"); return; }
    try {
      await API.post("/student/bookmark", {
        student: user._id, itemType: "material", itemId: m._id,
        itemData: { title: m.title, description: m.description, subject: m.subject }
      });
      setBookmarked(prev => new Set([...prev, m._id]));
      toast.success("Bookmarked!");
    } catch(e) { toast.error("Failed"); }
  };

  const typeIcon = { PDF:"📄", PPT:"📊", DOC:"📝", VIDEO:"🎬", LINK:"🔗" };
  const typeColor = { PDF:"bg-rose-500/15 text-rose-400", PPT:"bg-amber-500/15 text-amber-400", DOC:"bg-blue-500/15 text-blue-400", VIDEO:"bg-purple-500/15 text-purple-400", LINK:"bg-cyan-500/15 text-cyan-400" };

  const filtered = materials.filter(m =>
    m.title?.toLowerCase().includes(search.toLowerCase()) ||
    m.subject?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Study Materials</h1>
            <span className="text-xs text-slate-400">{filtered.length} resources</span>
          </div>
          <input className="input-field max-w-sm" placeholder="🔍 Search materials…" value={search} onChange={e=>setSearch(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((m,i) => (
              <motion.div key={m._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                className="glass-card group hover:-translate-y-1 transition-transform">
                <div className="flex items-start justify-between mb-3">
                  <span className={`badge ${typeColor[m.fileType] || "bg-slate-500/15 text-slate-400"}`}>
                    {typeIcon[m.fileType]||"📁"} {m.fileType}
                  </span>
                  <button onClick={()=>handleBookmark(m)}
                    className={`p-1.5 rounded-lg transition-all ${bookmarked.has(m._id)?"text-amber-400":"text-slate-500 hover:text-amber-400"}`}>
                    🔖
                  </button>
                </div>
                <h3 className="font-semibold text-white text-sm mb-1 line-clamp-1">{m.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">{m.description}</p>
                <div className="flex items-center justify-between">
                  <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20 text-xs">{m.subject}</span>
                  {m.fileUrl && (
                    <a href={m.fileUrl} target="_blank" rel="noreferrer"
                      className="text-xs text-primary-400 hover:text-primary-300 transition-colors font-medium">
                      Open →
                    </a>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-2">By: {m.uploaderName}</p>
              </motion.div>
            ))}
            {!filtered.length && (
              <div className="sm:col-span-2 lg:col-span-3 glass-card text-center py-16 text-slate-500">No materials available yet</div>
            )}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
