"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
      style={{ background: "#0f1117" }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-8"
          style={{ background: "linear-gradient(135deg, rgba(67,97,247,0.2), rgba(67,97,247,0.05))" }}>
          <Shield size={32} className="text-brand-400" />
        </div>

        <div className="font-bold mb-3 leading-none" style={{
          fontSize: "clamp(80px, 15vw, 140px)",
          background: "linear-gradient(135deg, #4361f7, #1e2a6e)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}>
          404
        </div>

        <h1 className="text-2xl font-bold text-white mb-3">Page not found</h1>
        <p className="text-slate-400 max-w-sm mb-10">
          This page doesn't exist or may have been moved. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary">
            <Home size={16} />
            Go Home
          </Link>
          <Link href="/analyze" className="btn-ghost">
            <Search size={16} />
            Analyze a Job
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
