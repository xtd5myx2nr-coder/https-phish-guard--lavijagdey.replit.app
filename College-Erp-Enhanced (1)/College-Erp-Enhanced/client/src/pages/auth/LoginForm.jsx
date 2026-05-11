import { useState } from "react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import Spinner from "../../components/shared/Spinner";

export default function LoginForm({ role, action, color, icon }) {
  const [form, setForm] = useState({ username:"", password:"" });
  const [showPw, setShowPw] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, errors } = useSelector(s => s[role]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(action(form, navigate));
  };

  const gradients = {
    admin:   "from-violet-600 to-purple-700",
    faculty: "from-blue-600 to-cyan-700",
    student: "from-emerald-600 to-teal-700",
  };
  const labels = { admin:"Admin Portal", faculty:"Faculty Portal", student:"Student Portal" };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br ${gradients[role]} opacity-10 rounded-full blur-3xl`} />
        <div className={`absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br ${gradients[role]} opacity-10 rounded-full blur-3xl`} />
      </div>

      <motion.div
        initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <Link to="/" className="text-slate-500 hover:text-slate-300 text-sm flex items-center gap-2 mb-6 transition-colors">
            ← Back to role selection
          </Link>
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradients[role]} flex items-center justify-center text-2xl mb-6 shadow-lg`}>
            {icon}
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{labels[role]}</h1>
          <p className="text-slate-400 text-sm mb-8">Sign in with your credentials</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Username</label>
              <input
                className="input-field"
                placeholder="Enter your username"
                value={form.username}
                onChange={e => setForm({...form, username:e.target.value})}
                required
              />
              {errors?.usernameError && <p className="text-rose-400 text-xs mt-1">{errors.usernameError}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  className="input-field pr-12"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({...form, password:e.target.value})}
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors text-sm">
                  {showPw ? "🙈" : "👁"}
                </button>
              </div>
              {errors?.passwordError && <p className="text-rose-400 text-xs mt-1">{errors.passwordError}</p>}
            </div>
            {errors?.backendError && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 text-rose-400 text-sm">
                ⚠ {errors.backendError}
              </div>
            )}
            <button type="submit" disabled={loading}
              className={`w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${gradients[role]} hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2 mt-2`}>
              {loading ? <Spinner size="sm" /> : "Sign In →"}
            </button>
          </form>

          <div className="mt-6 p-3 bg-white/5 rounded-xl border border-white/5 text-center">
            <p className="text-xs text-slate-500">Demo: username <span className="text-slate-300 font-mono">ADMDUMMY</span> · password <span className="text-slate-300 font-mono">admin123</span></p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
