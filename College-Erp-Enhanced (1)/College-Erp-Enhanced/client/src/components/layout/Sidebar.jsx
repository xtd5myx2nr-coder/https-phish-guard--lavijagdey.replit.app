import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch } from "react-redux";
import { logout } from "../../redux/actions/authActions";

export default function Sidebar({ role, links, user }) {
  const [collapsed, setCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const roleColors = { admin:"from-violet-600 to-purple-700", faculty:"from-blue-600 to-cyan-700", student:"from-emerald-600 to-teal-700" };
  const roleLabel  = { admin:"Admin Panel", faculty:"Faculty Portal", student:"Student Portal" };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="relative h-screen bg-slate-900/80 backdrop-blur-xl border-r border-white/5 flex flex-col overflow-hidden shrink-0"
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-white/5">
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColors[role]} flex items-center justify-center shrink-0 text-white font-bold text-sm`}>
          {user?.name?.[0] || "?"}
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || "User"}</p>
              <p className="text-xs text-slate-400 truncate">{roleLabel[role]}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0 text-slate-400 hover:text-white">
          {collapsed ? "→" : "←"}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-primary-600/20 text-primary-400 border border-primary-500/20"
                  : "text-slate-400 hover:text-white hover:bg-white/10"
              }`
            }
          >
            <span className="text-lg shrink-0">{link.icon}</span>
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                  className="text-sm font-medium whitespace-nowrap">
                  {link.label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/5">
        <button
          onClick={() => dispatch(logout(role, navigate))}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <span className="text-lg shrink-0">🚪</span>
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="text-sm font-medium">
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
