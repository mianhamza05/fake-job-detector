"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  Shield, Search, BarChart3, Lock, Upload, Brain,
  History, User, Settings, Bell, ArrowRight, CheckCircle,
  FileText, Cpu, AlertTriangle, TrendingUp, Database,
  GitBranch, Eye, Zap, Users, Key, RefreshCw, Download,
  Filter, Tag, ShieldCheck, Clock, Layers, Globe, Mail
} from "lucide-react";
import PublicNav from "@/components/layout/PublicNav";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay }
});

const CATEGORIES = ["All", "Analysis", "Dashboard", "Security", "Admin", "Account"];

const ALL_FEATURES = [
  {
    category: "Analysis",
    icon: Search,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "Multi-Field Job Analysis",
    desc: "Analyze a job posting across 14 distinct fields — title, description, company profile, requirements, benefits, salary, location, email, website, employment type, industry, and more. The more fields you fill, the more accurate the result.",
    tags: ["NLP", "ML", "Real-time"]
  },
  {
    category: "Analysis",
    icon: Upload,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "File Upload Analysis",
    desc: "Upload a PDF, DOCX, or TXT file containing a job posting. The system automatically extracts all text, parses it into structured fields, and runs the full analysis pipeline — no manual copy-pasting needed.",
    tags: ["PDF", "DOCX", "TXT"]
  },
  {
    category: "Analysis",
    icon: Eye,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "Explainable AI Verdicts",
    desc: "Every prediction comes with a full explanation. The system shows you exactly which risk signals triggered the verdict — missing company info, suspicious email domain, financial red-flag keywords, urgency language, and more.",
    tags: ["XAI", "Transparency", "Risk indicators"]
  },
  {
    category: "Analysis",
    icon: Tag,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "Keyword Highlighting",
    desc: "Suspicious keywords detected in the job description are visually highlighted inline. You can see at a glance exactly which phrases flagged the posting — 'wire transfer', 'urgent apply now', 'no experience needed', and dozens more.",
    tags: ["Visualization", "NLP"]
  },
  {
    category: "Analysis",
    icon: TrendingUp,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "Risk Meter & Confidence Score",
    desc: "An animated circular risk meter shows the overall fraud risk percentage from 0–100%. A probability bar shows the model's confidence split between Fake and Real. Risk level is classified as Low, Medium, or High with color-coded indicators.",
    tags: ["Visualization", "Confidence"]
  },
  {
    category: "Analysis",
    icon: ShieldCheck,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    title: "Personalised Safety Tips",
    desc: "Based on the verdict and risk level, the system generates tailored safety recommendations for the job seeker — from 'do not apply' warnings for high-risk postings to 'verify the company independently' for medium-risk ones.",
    tags: ["Safety", "Recommendations"]
  },
  {
    category: "Dashboard",
    icon: BarChart3,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    title: "Analytics Dashboard",
    desc: "A full analytics dashboard with 4 stat cards (total analyses, fake detected, real verified, model accuracy), weekly line chart, monthly stacked bar chart, risk distribution doughnut chart, and top-industry bar chart.",
    tags: ["Charts", "Analytics"]
  },
  {
    category: "Dashboard",
    icon: History,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    title: "Prediction History",
    desc: "Every analysis you run is saved and accessible in your history. Filter by verdict (real/fake) or risk level (low/medium/high). Paginated table view with clickable rows that take you back to the full result.",
    tags: ["History", "Filter", "Pagination"]
  },
  {
    category: "Dashboard",
    icon: Filter,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    title: "Recent Predictions Feed",
    desc: "The dashboard homepage shows the 10 most recent analyses across all users — job title, company name, verdict badge, risk badge, and timestamp. A quick global view of system activity without needing to go to the full history.",
    tags: ["Feed", "Real-time"]
  },
  {
    category: "Dashboard",
    icon: Globe,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    title: "Industry Distribution Chart",
    desc: "A bar chart shows which industries are most frequently analyzed — Technology, Finance, Healthcare, Marketing, and others. Helps identify which sectors have the highest volume of suspicious postings over time.",
    tags: ["Industry", "Trends"]
  },
  {
    category: "Security",
    icon: Lock,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    title: "JWT Authentication",
    desc: "Secure access and refresh token system. The access token expires after 1 hour and is silently refreshed using the long-lived refresh token. Tokens are validated on every protected API request with custom error messages.",
    tags: ["JWT", "Tokens", "Auth"]
  },
  {
    category: "Security",
    icon: Key,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    title: "Password Security",
    desc: "Passwords are hashed with Bcrypt before being stored. The registration form enforces 8+ characters, uppercase, lowercase, and at least one digit. Real-time password strength indicator shown while typing.",
    tags: ["Bcrypt", "Hashing"]
  },
  {
    category: "Security",
    icon: Bell,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    title: "Rate Limiting",
    desc: "Per-endpoint rate limiting protects against brute force and abuse. Predictions are limited to 30/hour per IP, logins to 20/hour, registrations to 10/hour, and password resets to 5/hour. Returns a 429 with a clear error message.",
    tags: ["Rate limit", "Protection"]
  },
  {
    category: "Security",
    icon: GitBranch,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    title: "Audit Logging",
    desc: "Every admin action, login event, and prediction is logged to the AuditLog collection with timestamp, IP address, user agent, action type, resource, and status. Admins can browse paginated audit logs from the admin panel.",
    tags: ["Logging", "Compliance"]
  },
  {
    category: "Security",
    icon: Shield,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    title: "CORS & Input Sanitization",
    desc: "Strict CORS policy allows only the configured frontend origin. All user input is sanitized and length-capped server-side before processing. File uploads are validated for MIME type and capped at 16MB.",
    tags: ["CORS", "XSS", "Validation"]
  },
  {
    category: "Admin",
    icon: Users,
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    title: "User Management",
    desc: "Admins can view all registered users in a paginated table, search by name or email, suspend or reactivate accounts with a toggle, and permanently delete non-admin users. All actions are audit logged.",
    tags: ["Users", "RBAC"]
  },
  {
    category: "Admin",
    icon: Cpu,
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    title: "ML Model Comparison",
    desc: "The admin panel shows all trained models side by side — Accuracy, Precision, Recall, F1, ROC-AUC, Cross-Val Mean, and training time for each. Admins can switch the active model with one click without any redeployment.",
    tags: ["ML", "Model switching"]
  },
  {
    category: "Admin",
    icon: RefreshCw,
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    title: "One-Click Model Retraining",
    desc: "Trigger a full retraining run from the admin panel — the backend runs the complete ML pipeline (preprocessing, TF-IDF, all four models, evaluation, auto-selection) and updates the active model. No SSH or command line needed.",
    tags: ["Retraining", "Pipeline"]
  },
  {
    category: "Admin",
    icon: Database,
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    title: "System Analytics",
    desc: "Admins see a comprehensive analytics view combining global stats, weekly and monthly trends, industry distribution, risk distribution, and the active model's current performance metrics — all on one screen.",
    tags: ["Analytics", "Overview"]
  },
  {
    category: "Account",
    icon: User,
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    title: "User Profile",
    desc: "Users can update their first name, last name, and email address. A profile header shows their username, role badge, email, and a running count of how many analyses they have completed since joining.",
    tags: ["Profile", "Settings"]
  },
  {
    category: "Account",
    icon: Key,
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    title: "Password Change",
    desc: "Authenticated users can change their password from the profile page. The form requires the current password for verification before accepting a new one, which must meet the same strength requirements as registration.",
    tags: ["Password", "Security"]
  },
  {
    category: "Account",
    icon: Mail,
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    title: "Forgot Password Flow",
    desc: "Users who forget their password can request a reset token via email. The token expires after 1 hour. A separate reset form accepts the token and new password. The flow is rate-limited to 5 attempts per hour.",
    tags: ["Reset", "Email"]
  }
];

const COMPARISON_ROWS = [
  { feature: "Job form analysis", free: true, authenticated: true },
  { feature: "File upload (PDF/DOCX/TXT)", free: true, authenticated: true },
  { feature: "Risk meter & confidence score", free: true, authenticated: true },
  { feature: "Explainable risk indicators", free: true, authenticated: true },
  { feature: "Keyword highlighting", free: true, authenticated: true },
  { feature: "Safety recommendations", free: true, authenticated: true },
  { feature: "Prediction history saved", free: false, authenticated: true },
  { feature: "Filter & search history", free: false, authenticated: true },
  { feature: "Personal dashboard", free: false, authenticated: true },
  { feature: "Profile management", free: false, authenticated: true },
  { feature: "Password change", free: false, authenticated: true }
];

export default function FeaturesPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = activeCategory === "All"
    ? ALL_FEATURES
    : ALL_FEATURES.filter(f => f.category === activeCategory);

  return (
    <div className="min-h-screen" style={{ background: "#0f1117" }}>
      <PublicNav />

      <section className="relative pt-36 pb-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] opacity-10"
            style={{ background: "radial-gradient(ellipse, #4361f7 0%, transparent 70%)" }}
          />
        </div>
        <motion.div {...fadeUp()} className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold mb-6">
            <Zap size={13} />
            Full Feature List
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white tracking-tight mb-6">
            Everything the system{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #4361f7, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              can do
            </span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            22 features across analysis, dashboards, security, admin tools, and account management —
            all built into a single production-ready system.
          </p>
        </motion.div>
      </section>

      <section className="py-4 px-4 border-y border-white/[0.05]"
        style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-4">
            {[
              { icon: Search, label: "6 Analysis features", color: "#4361f7" },
              { icon: BarChart3, label: "4 Dashboard features", color: "#22c55e" },
              { icon: Lock, label: "5 Security features", color: "#f59e0b" },
              { icon: Shield, label: "3 Admin features", color: "#a855f7" },
              { icon: User, label: "3 Account features", color: "#ef4444" },
              { icon: Cpu, label: "4 ML models", color: "#818cf8" }
            ].map((s, i) => (
              <motion.div key={s.label} {...fadeUp(i * 0.05)}
                className="flex flex-col items-center gap-2 text-center">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.color}18` }}>
                  <s.icon size={17} style={{ color: s.color }} />
                </div>
                <p className="text-xs text-slate-400">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeCategory === cat
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white border border-white/[0.06] hover:border-white/[0.12]"
                }`}
                style={activeCategory === cat ? {} : { background: "rgba(255,255,255,0.03)" }}
              >
                {cat}
                <span className="ml-2 text-xs opacity-60">
                  {cat === "All" ? ALL_FEATURES.length : ALL_FEATURES.filter(f => f.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filtered.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="card glass-hover flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: feature.bg }}>
                    <feature.icon size={19} style={{ color: feature.color }} />
                  </div>
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                    style={{ background: `${feature.color}12`, color: feature.color }}
                  >
                    {feature.category}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-white mb-2 text-[15px]">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                  {feature.tags.map(tag => (
                    <span key={tag}
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        color: "#64748b",
                        border: "1px solid rgba(255,255,255,0.06)"
                      }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How the Analysis Works
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              From input to verdict — what happens inside the system every time you submit a job posting
            </p>
          </motion.div>

          <div className="space-y-4">
            {[
              {
                step: "01",
                icon: FileText,
                title: "You submit the job posting",
                desc: "Via the form (up to 14 fields) or by uploading a PDF/DOCX/TXT file. File uploads are automatically parsed into structured text before analysis."
              },
              {
                step: "02",
                icon: Brain,
                title: "Text preprocessing runs",
                desc: "HTML tags and URLs are stripped. Text is lowercased, special characters removed, stopwords filtered, and words lemmatized using NLTK WordNet. All fields are merged into one combined document."
              },
              {
                step: "03",
                icon: Cpu,
                title: "TF-IDF vectorization",
                desc: "The cleaned text is transformed into a 50,000-feature TF-IDF vector using the same vocabulary the model was trained on — bigrams, sublinear TF scaling, min/max document frequency filters."
              },
              {
                step: "04",
                icon: Shield,
                title: "ML model scores the posting",
                desc: "The active model (best by F1 score from training) outputs a probability score for Fake and Real. The higher the fake probability, the more suspicious the posting."
              },
              {
                step: "05",
                icon: AlertTriangle,
                title: "Rule-based risk signals run in parallel",
                desc: "Independent of the ML model, the system checks for missing company info, suspicious email domains, financial red-flag keywords, urgency language, unrealistic salary, and vague requirements."
              },
              {
                step: "06",
                icon: TrendingUp,
                title: "Risk score is computed",
                desc: "The final risk percentage combines the ML model score (up to 40 points), rule-based indicator count (up to 40 points), and suspicious keyword count (up to 20 points), capped at 100%."
              },
              {
                step: "07",
                icon: Eye,
                title: "Full result returned in under 200ms",
                desc: "Verdict (Fake/Real), confidence score, risk percentage, risk level (Low/Medium/High), all risk indicators with severity, suspicious keywords, model used, processing time, and personalised safety tips."
              }
            ].map((s, i) => (
              <motion.div key={s.step} {...fadeUp(i * 0.06)}
                className="card flex items-start gap-5 glass-hover">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm"
                  style={{
                    background: "rgba(67,97,247,0.1)",
                    color: "#4361f7"
                  }}>
                  {s.step}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <s.icon size={15} className="text-slate-500" />
                    <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Free vs Authenticated
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Core analysis is available to everyone. Create a free account to unlock history,
              personal dashboards, and saved results.
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="card overflow-hidden">
            <div className="grid grid-cols-3 text-xs font-semibold text-slate-500 uppercase tracking-wider pb-4 mb-2 border-b border-white/[0.06]">
              <span className="col-span-1">Feature</span>
              <span className="text-center">No account</span>
              <span className="text-center text-brand-400">Free account</span>
            </div>

            <div className="space-y-1">
              {COMPARISON_ROWS.map((row, i) => (
                <div
                  key={row.feature}
                  className={`grid grid-cols-3 items-center py-3 px-1 rounded-lg text-sm transition-colors ${
                    i % 2 === 0 ? "bg-white/[0.01]" : ""
                  }`}
                >
                  <span className="text-slate-300 col-span-1">{row.feature}</span>
                  <span className="flex justify-center">
                    {row.free
                      ? <CheckCircle size={16} className="text-success-400" />
                      : <span className="w-4 h-px bg-white/[0.08] block mt-2" />}
                  </span>
                  <span className="flex justify-center">
                    <CheckCircle size={16} className="text-success-400" />
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Built for the real world
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              This is not a demo prototype. Every layer is production-ready.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Clock,
                color: "#4361f7",
                bg: "rgba(67,97,247,0.1)",
                title: "Sub-200ms inference",
                desc: "TF-IDF vectorization and model inference complete in under 200 milliseconds on average."
              },
              {
                icon: Database,
                color: "#22c55e",
                bg: "rgba(34,197,94,0.1)",
                title: "MongoDB persistence",
                desc: "All predictions, users, models, and audit logs stored in MongoDB with indexed queries."
              },
              {
                icon: Layers,
                color: "#f59e0b",
                bg: "rgba(245,158,11,0.1)",
                title: "Modular architecture",
                desc: "Flask blueprints, service layer, model layer, and utility layer — cleanly separated."
              },
              {
                icon: Download,
                color: "#a855f7",
                bg: "rgba(168,85,247,0.1)",
                title: "Docker ready",
                desc: "Docker Compose config for MongoDB, backend, and frontend — run everything with one command."
              }
            ].map((item, i) => (
              <motion.div key={item.title} {...fadeUp(i * 0.07)} className="card glass-hover text-center">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: item.bg }}>
                  <item.icon size={19} style={{ color: item.color }} />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div {...fadeUp()} className="card border border-brand-500/20 py-16"
            style={{ background: "linear-gradient(135deg, rgba(67,97,247,0.04), transparent)" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}>
              <Zap size={26} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to analyse your first job posting?
            </h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto text-sm leading-relaxed">
              It is free, takes under 10 seconds, and no account is required to run your first analysis.
              Create an account to save your results and track history.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/analyze" className="btn-primary px-8 py-3">
                Analyse a Job Now
                <ArrowRight size={16} />
              </Link>
              <Link href="/register" className="btn-ghost px-8 py-3">
                Create Free Account
              </Link>
            </div>
          </motion.div>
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
          <p className="text-xs text-slate-600">Built for portfolio and academic purposes</p>
        </div>
      </footer>
    </div>
  );
}
