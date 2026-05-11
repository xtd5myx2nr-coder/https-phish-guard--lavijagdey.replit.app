import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const roles = [
  { label:"Student",  path:"/login/student",  icon:"🎓", color:"from-emerald-600 to-teal-700",   desc:"View results, attendance & more" },
  { label:"Faculty",  path:"/login/faculty",  icon:"👨‍🏫", color:"from-blue-600 to-cyan-700",     desc:"Manage classes, marks & materials" },
  { label:"Admin",    path:"/login/admin",    icon:"🛡️", color:"from-violet-600 to-purple-700", desc:"Full system management & analytics" },
];

export default function Login() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-3xl px-4">
        <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-accent-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-primary-500/25">
            🏫
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">EduERP</h1>
          <p className="text-slate-400">College Management System · Select your role to continue</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((r, i) => (
            <motion.button
              key={r.label}
              initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => navigate(r.path)}
              className={`group relative overflow-hidden rounded-2xl p-6 text-left border border-white/10 bg-gradient-to-br ${r.color} bg-opacity-10 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="text-4xl mb-4">{r.icon}</div>
              <h3 className="text-xl font-bold text-white mb-1">{r.label}</h3>
              <p className="text-sm text-white/70">{r.desc}</p>
              <div className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-white/5 group-hover:scale-150 transition-transform duration-500" />
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
