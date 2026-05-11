import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function Bookmarks() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [bookmarks, setBookmarks] = useState([]);
  const [filter, setFilter] = useState("all");

  const fetchBookmarks = () => {
    if (!user?._id) return;
    API.get(`/student/bookmarks/${user._id}`).then(r => setBookmarks(r.data.result || []));
  };
  useEffect(() => { fetchBookmarks(); }, [user]);

  const handleRemove = async (id) => {
    await API.delete(`/student/bookmark/${id}`);
    toast.success("Removed"); fetchBookmarks();
  };

  const filtered = filter === "all" ? bookmarks : bookmarks.filter(b => b.itemType === filter);

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">My Bookmarks</h1>
            <span className="text-xs text-slate-400">{bookmarks.length} saved</span>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2">
            {["all","notice","material"].map(f => (
              <button key={f} onClick={()=>setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter===f?"bg-primary-600 text-white":"btn-ghost text-slate-400"}`}>
                {f==="all"?"All 📋":f==="notice"?"Notices 📢":"Materials 📦"}
              </button>
            ))}
          </div>

          <div className="grid gap-4">
            {filtered.map((b,i) => (
              <motion.div key={b._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                className="glass-card group hover:-translate-y-0.5 transition-transform">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3 flex-1">
                    <span className="text-2xl mt-0.5">{b.itemType==="notice"?"📢":"📦"}</span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-white">
                          {b.itemData?.topic || b.itemData?.title || "Bookmark"}
                        </h3>
                        <span className={`badge border ${b.itemType==="notice"?"bg-amber-500/15 text-amber-400 border-amber-500/20":"bg-blue-500/15 text-blue-400 border-blue-500/20"}`}>
                          {b.itemType}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm line-clamp-2">{b.itemData?.content || b.itemData?.description}</p>
                      <p className="text-xs text-slate-500 mt-1">Saved {new Date(b.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                  </div>
                  <button onClick={()=>handleRemove(b._id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-xl text-rose-400 hover:bg-rose-500/10">
                    🗑️
                  </button>
                </div>
              </motion.div>
            ))}
            {!filtered.length && (
              <div className="glass-card text-center py-16">
                <p className="text-4xl mb-3">🔖</p>
                <p className="text-slate-400 font-medium">No bookmarks yet</p>
                <p className="text-slate-500 text-sm mt-1">Bookmark notices and materials to find them here</p>
              </div>
            )}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
