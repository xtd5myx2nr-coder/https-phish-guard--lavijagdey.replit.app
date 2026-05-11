import Sidebar from "./Sidebar";
import NotificationBell from "../shared/NotificationBell";

export default function DashboardLayout({ role, links, user, children }) {
  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar role={role} links={links} user={user} />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-sm shrink-0">
          <div>
            <h2 className="font-semibold text-white text-sm">
              {new Date().toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0] || "?"}
            </div>
          </div>
        </header>
        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
