"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Shield, Search, BarChart3, Lock, Zap, Eye,
  ArrowRight, CheckCircle, AlertTriangle, ChevronRight
} from "lucide-react";
import PublicNav from "@/components/layout/PublicNav";

const features = [
  {
    icon: Search,
    title: "Multi-Field Analysis",
    desc: "Analyze job title, description, company details, salary, email domain, and more in seconds."
  },
  {
    icon: Zap,
    title: "Four ML Models",
    desc: "Naive Bayes, Logistic Regression, SVM, and Random Forest — the best model wins automatically."
  },
  {
    icon: Eye,
    title: "Explainable Results",
    desc: "We don't just give you a verdict. We show exactly which signals triggered the detection."
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track trends, industry breakdowns, and your personal prediction history over time."
  },
  {
    icon: Lock,
    title: "Secure & Private",
    desc: "JWT authentication, password hashing, rate limiting, and no data sharing with third parties."
  },
  {
    icon: Shield,
    title: "File Upload Support",
    desc: "Upload PDF or DOCX job descriptions directly — we extract and analyze the text automatically."
  }
];

const steps = [
  { n: "01", title: "Paste or Upload", desc: "Enter the job posting details or upload the file" },
  { n: "02", title: "AI Analyzes", desc: "Four ML models inspect hundreds of signals simultaneously" },
  { n: "03", title: "Get the Verdict", desc: "Receive a risk score, confidence level, and full explanation" }
];

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: "#0f1117" }}>
      <PublicNav />

      <section className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 pt-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #4361f7 0%, transparent 70%)" }} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold mb-8">
            <Shield size={13} />
            AI-Powered Fraud Detection
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-none mb-6">
            Stop Fake Jobs{" "}
            <span style={{
              background: "linear-gradient(135deg, #4361f7, #818cf8)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              Before They Stop You
            </span>
          </h1>

          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
            Our machine learning system analyzes job postings across dozens of risk signals —
            salary anomalies, email domains, urgency language, missing details — and gives you
            a clear verdict in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register" className="btn-primary text-base px-8 py-3.5">
              Start Analyzing Free
              <ArrowRight size={18} />
            </Link>
            <Link href="/about" className="btn-ghost text-base px-8 py-3.5">
              Learn how it works
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-6 mt-12 text-sm text-slate-400">
            {["No credit card required", "Free to start", "Instant results"].map(t => (
              <span key={t} className="flex items-center gap-2">
                <CheckCircle size={14} className="text-success-400" />
                {t}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Three steps from pasting a job posting to a full fraud analysis report
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card text-center relative"
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 font-bold text-lg"
                  style={{ background: "linear-gradient(135deg, rgba(67,97,247,0.2), rgba(67,97,247,0.05))", color: "#4361f7" }}>
                  {s.n}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-400">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything You Need</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              A complete fraud detection system built for job seekers and researchers alike
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="card glass-hover"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-brand-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="card glow-blue border border-brand-500/20 py-16">
            <div className="flex justify-center gap-4 mb-6">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-danger-500/10 border border-danger-500/20 text-danger-400 text-xs font-medium">
                <AlertTriangle size={13} />
                FAKE JOB DETECTED
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success-500/10 border border-success-500/20 text-success-400 text-xs font-medium">
                <CheckCircle size={13} />
                LEGITIMATE POSTING
              </div>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Protect yourself — it takes 10 seconds
            </h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto">
              Thousands of fake job postings are created every day. Our system has been trained on
              real data to catch the patterns human eyes miss.
            </p>
            <Link href="/register" className="btn-primary text-base px-10 py-3.5 inline-flex">
              Get Started Free
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.06] py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
              <Shield size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-white">FakeJobDetector</span>
          </div>
          <div className="flex gap-6">
            {["About", "Features", "FAQ", "Contact"].map(l => (
              <Link key={l} href={`/${l.toLowerCase()}`}
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
                {l}
              </Link>
            ))}
          </div>
          <p className="text-xs text-slate-600">
            Built for portfolio & academic purposes
          </p>
        </div>
      </footer>
    </div>
  );
}
