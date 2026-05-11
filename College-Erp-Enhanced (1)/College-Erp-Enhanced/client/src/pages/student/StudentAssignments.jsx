import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageTransition from "../../components/shared/PageTransition";
import { STUDENT_LINKS } from "./StudentDashboard";
import { useSelector } from "react-redux";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function StudentAssignments() {
  const { authData } = useSelector(s => s.student);
  const user = authData?.result;
  const [assignments, setAssignments] = useState([]);
  const [submitting, setSubmitting] = useState(null);
  const [fileUrl, setFileUrl] = useState("");

  useEffect(() => {
    if (!user) return;
    API.post("/student/getassignments", { department: user.department, year: user.year, section: user.section })
      .then(r => setAssignments(r.data.result || []));
  }, [user]);

  const handleSubmit = async (assignment) => {
    if (!fileUrl.trim()) { toast.error("Enter file URL"); return; }
    try {
      await API.post("/student/submitassignment", {
        assignmentId: assignment._id, studentId: user._id,
        studentName: user.name, fileUrl
      });
      toast.success("Assignment submitted!");
      setSubmitting(null); setFileUrl("");
      API.post("/student/getassignments", { department: user.department, year: user.year, section: user.section })
        .then(r => setAssignments(r.data.result || []));
    } catch(e) { toast.error(e.response?.data?.error || "Submission failed"); }
  };

  const isSubmitted = (a) => a.submissions?.some(s => s.student === user?._id);
  const isOverdue = (date) => new Date(date) < new Date();
  const daysLeft = (date) => Math.ceil((new Date(date) - new Date()) / (1000*60*60*24));

  return (
    <DashboardLayout role="student" links={STUDENT_LINKS} user={user}>
      <PageTransition>
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h1 className="text-2xl font-bold text-white">Assignments</h1>
            <div className="flex gap-3 text-sm">
              <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                {assignments.filter(a => isSubmitted(a)).length} Submitted
              </span>
              <span className="badge bg-amber-500/15 text-amber-400 border border-amber-500/20">
                {assignments.filter(a => !isSubmitted(a) && !isOverdue(a.dueDate)).length} Pending
              </span>
              <span className="badge bg-rose-500/15 text-rose-400 border border-rose-500/20">
                {assignments.filter(a => !isSubmitted(a) && isOverdue(a.dueDate)).length} Overdue
              </span>
            </div>
          </div>

          <div className="grid gap-4">
            {assignments.map((a,i) => {
              const submitted = isSubmitted(a);
              const overdue   = isOverdue(a.dueDate);
              const days      = daysLeft(a.dueDate);

              return (
                <motion.div key={a._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
                  className="glass-card">
                  <div className="flex items-start gap-4 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="text-xl">📌</span>
                        <h3 className="font-semibold text-white">{a.title}</h3>
                        {submitted
                          ? <span className="badge bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">✓ Submitted</span>
                          : overdue
                            ? <span className="badge bg-rose-500/15 text-rose-400 border border-rose-500/20">Overdue</span>
                            : <span className="badge bg-amber-500/15 text-amber-400 border border-amber-500/20">{days}d left</span>
                        }
                      </div>
                      <p className="text-slate-400 text-sm mb-3">{a.description}</p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="badge bg-blue-500/15 text-blue-400 border border-blue-500/20">{a.subject}</span>
                        <span className="badge bg-slate-500/15 text-slate-300 border border-slate-500/20">{a.totalMarks} marks</span>
                        <span className="text-slate-500">Due: {new Date(a.dueDate).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</span>
                      </div>
                    </div>

                    {!submitted && !overdue && (
                      <div className="shrink-0">
                        {submitting === a._id ? (
                          <div className="flex gap-2 items-center">
                            <input className="input-field text-sm w-48" placeholder="Paste file URL…"
                              value={fileUrl} onChange={e=>setFileUrl(e.target.value)} />
                            <button onClick={()=>handleSubmit(a)} className="btn-primary text-sm py-2">Submit</button>
                            <button onClick={()=>setSubmitting(null)} className="btn-ghost text-sm py-2">✕</button>
                          </div>
                        ) : (
                          <button onClick={()=>setSubmitting(a._id)} className="btn-primary text-sm">Submit →</button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {!assignments.length && (
              <div className="glass-card text-center py-16 text-slate-500">No assignments yet</div>
            )}
          </div>
        </div>
      </PageTransition>
    </DashboardLayout>
  );
}
