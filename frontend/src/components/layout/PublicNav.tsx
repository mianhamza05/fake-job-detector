"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Menu, X, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" }
];

export default function PublicNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "rgba(15, 17, 23, 0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)"
      }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
            <Shield size={16} className="text-white" />
          </div>
          <span className="font-bold text-white text-[15px]">FakeJobDetector</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => (
            <Link key={href} href={href}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200",
                pathname === href
                  ? "text-white bg-white/[0.07]"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
              )}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link href="/dashboard" className="btn-primary text-[13px] px-4 py-2">
              Open Dashboard
              <ChevronRight size={14} />
            </Link>
          ) : (
            <>
              <Link href="/login"
                className="btn-ghost text-[13px] px-4 py-2">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary text-[13px] px-4 py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/05"
          onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/[0.06] bg-surface-50 px-4 py-4 space-y-1">
            {navLinks.map(({ href, label }) => (
              <Link key={href} href={href}
                onClick={() => setOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/05">
                {label}
              </Link>
            ))}
            <div className="pt-3 border-t border-white/[0.06] flex flex-col gap-2">
              {isAuthenticated ? (
                <Link href="/dashboard" className="btn-primary text-center">Open Dashboard</Link>
              ) : (
                <>
                  <Link href="/login" className="btn-ghost text-center">Sign in</Link>
                  <Link href="/register" className="btn-primary text-center">Get Started</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
