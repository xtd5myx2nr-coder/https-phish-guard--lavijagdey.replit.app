import { motion } from "framer-motion";
export default function StatCard({ icon, label, value, trend, color = "blue", delay = 0 }) {
  const colors = {
    blue:   "from-blue-600/20 to-blue-500/5 border-blue-500/20 text-blue-400",
    purple: "from-purple-600/20 to-purple-500/5 border-purple-500/20 text-purple-400",
    green:  "from-emerald-600/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
    amber:  "from-amber-600/20 to-amber-500/5 border-amber-500/20 text-amber-400",
    rose:   "from-rose-600/20 to-rose-500/5 border-rose-500/20 text-rose-400",
  };
  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      transition={{ delay, duration:0.4 }}
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 ${colors[color]} cursor-default group hover:-translate-y-1 transition-transform duration-300`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value ?? "—"}</p>
          {trend !== undefined && (
            <p className={`text-xs mt-2 font-medium ${trend >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}% vs last month
            </p>
          )}
        </div>
        <div className={`text-3xl opacity-80 group-hover:scale-110 transition-transform duration-300`}>{icon}</div>
      </div>
      <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/3 group-hover:scale-125 transition-transform duration-500" />
    </motion.div>
  );
}
