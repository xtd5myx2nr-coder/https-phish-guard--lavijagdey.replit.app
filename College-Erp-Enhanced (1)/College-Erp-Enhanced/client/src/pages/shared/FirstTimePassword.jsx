import { useState } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import API from "../../utils/api";
import toast from "react-hot-toast";

export default function FirstTimePassword({ role }) {
  const { authData } = useSelector(s => s[role]);
  const user = authData?.result;
  const navigate = useNavigate();
  const [form, setForm] = useState({ newPassword:"", confirmPassword:"" });

  const gradients = { admin:"from-violet-600 to-purple-700", faculty:"from-blue-600 to-cyan-700", student:"from-emerald-600 to-teal-700" };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/${role}/updatepassword`, { ...form, email: user?.email });
      toast.success("Password set! Please log in again.");
      navigate("/");
    } catch(e) { toast.error(e.response?.data?.mismatchError || "Failed"); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}}
        className="w-full max-w-md mx-4 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradients[role]} flex items-center justify-center text-2xl mb-5`}>
          🔒
        </div>
        <h1 className="text-xl font-bold text-white mb-1">Set Your Password</h1>
        <p className="text-slate-400 text-sm mb-6">Please set a new password to continue.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">New Password</label>
            <input type="password" className="input-field" value={form.newPassword}
              onChange={e=>setForm({...form,newPassword:e.target.value})} required />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Confirm Password</label>
            <input type="password" className="input-field" value={form.confirmPassword}
              onChange={e=>setForm({...form,confirmPassword:e.target.value})} required />
          </div>
          <button type="submit" className={`w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${gradients[role]} hover:opacity-90 transition-all`}>
            Set Password →
          </button>
        </form>
      </motion.div>
    </div>
  );
}
