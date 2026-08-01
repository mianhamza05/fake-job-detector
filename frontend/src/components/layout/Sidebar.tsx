"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Search, History, User, Settings,
  Shield, LogOut, BarChart3, Users, ChevronRight, Cpu
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const userLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyze", label: "Analyze Job", icon: Search },
  { href: "/history", label: "My History", icon: History },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings }
];

const adminLinks = [
  { href: "/admin", label: "Admin Panel", icon: Shield },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/models", label: "ML Models", icon: Cpu },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, clearAuth } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {}
    clearAuth();
    toast.success("Logged out");
    router.push("/");
  };

  return (
    <aside className="w-64 h-screen flex flex-col border-r border-white/[0.06] bg-surface-50 shrink-0">
      <div className="p-6 border-b border-white/[0.06]">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
            <Shield size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">FakeJobDetector</p>
            <p className="text-xs text-slate-500">AI-Powered Analysis</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 mb-2 mt-1">
          Navigation
        </p>
        {userLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={cn("nav-link", active && "active")}>
              <Icon size={17} />
              <span>{label}</span>
              {active && (
                <ChevronRight size={14} className="ml-auto text-brand-400" />
              )}
            </Link>
          );
        })}

        {user?.role === "admin" && (
          <>
            <div className="h-px bg-white/[0.06] my-3" />
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 mb-2">
              Admin
            </p>
            {adminLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || pathname.startsWith(href + "/");
              return (
                <Link key={href} href={href}
                  className={cn("nav-link", active && "active")}>
                  <Icon size={17} />
                  <span>{label}</span>
                  {active && (
                    <ChevronRight size={14} className="ml-auto text-brand-400" />
                  )}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-white/[0.06]">
        <div className="flex items-center gap-3 p-3 rounded-xl mb-2"
          style={{ background: "rgba(255,255,255,0.03)" }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
            {user?.username?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.username}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="nav-link w-full text-danger-500 hover:text-danger-400"
          style={{ color: "#ef4444" }}>
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
