"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Shield, Brain, Database, Code2, BarChart3, Lock,
  CheckCircle, ArrowRight, Cpu, FileSearch, AlertTriangle,
  Users, Layers, GitBranch, TrendingUp, Search
} from "lucide-react";
import PublicNav from "@/components/layout/PublicNav";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay }
});

const TECH_STACK = [
  {
    category: "Frontend",
    icon: Code2,
    color: "#4361f7",
    bg: "rgba(67,97,247,0.1)",
    items: ["Next.js 14 (App Router)", "TypeScript", "Tailwind CSS", "Framer Motion", "Chart.js", "Zustand"]
  },
  {
    category: "Backend",
    icon: Layers,
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    items: ["Python 3.11", "Flask 3", "Flask-JWT-Extended", "MongoEngine", "Flask-Limiter", "Gunicorn"]
  },
  {
    category: "Machine Learning",
    icon: Brain,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    items: ["Scikit-learn", "NLTK", "Pandas & NumPy", "TF-IDF Vectorizer", "Joblib", "4-Model Pipeline"]
  },
  {
    category: "Database & DevOps",
    icon: Database,
    color: "#a855f7",
    bg: "rgba(168,85,247,0.1)",
    items: ["MongoDB Atlas", "Docker Compose", "GitHub Actions CI/CD", "JWT Authentication", "Rate Limiting", "Render + Vercel"]
  }
];

const ML_MODELS = [
  {
    name: "Multinomial Naive Bayes",
    desc: "Fast probabilistic classifier. Strong baseline for text classification tasks.",
    strength: "Speed",
    color: "#4361f7"
  },
  {
    name: "Logistic Regression",
    desc: "Linear model with L2 regularization and balanced class weights.",
    strength: "Interpretability",
    color: "#22c55e"
  },
  {
    name: "Linear SVM",
    desc: "Support vector classifier with Platt scaling for probability calibration.",
    strength: "High-dim accuracy",
    color: "#f59e0b"
  },
  {
    name: "Random Forest",
    desc: "200-tree ensemble with balanced weights. Robust to noisy features.",
    strength: "Robustness",
    color: "#ef4444"
  }
];

const PIPELINE_STEPS = [
  { n: "01", title: "Data Ingestion", desc: "Load Kaggle fake job postings dataset. Remove duplicates and rows with insufficient text." },
  { n: "02", title: "Text Cleaning", desc: "Strip HTML tags, remove URLs, lowercase, remove special characters and numbers." },
  { n: "03", title: "NLP Processing", desc: "NLTK stopword removal, WordNet lemmatization, tokenization." },
  { n: "04", title: "Feature Engineering", desc: "Merge job title, description, requirements, company profile, benefits and location into one combined field." },
  { n: "05", title: "TF-IDF Vectorization", desc: "50,000-feature TF-IDF with bigrams, sublinear TF scaling, min_df=2, max_df=0.95." },
  { n: "06", title: "Model Training", desc: "All four models trained in parallel with stratified 80/20 split and 5-fold cross validation." },
  { n: "07", title: "Evaluation", desc: "Accuracy, Precision, Recall, F1, ROC-AUC, cross-val mean/std, training time, inference time." },
  { n: "08", title: "Auto-Selection", desc: "Best model by F1 score is automatically saved as the active model. All results stored in MongoDB." }
];

const RISK_SIGNALS = [
  { icon: AlertTriangle, label: "Suspicious email domains", desc: "Personal email (Gmail, Yahoo) used as official company contact" },
  { icon: Search, label: "Urgency language", desc: "Excessive use of words like 'urgent', 'ASAP', 'act now', 'limited time'" },
  { icon: Shield, label: "Missing company info", desc: "No company name, profile, or website provided" },
  { icon: TrendingUp, label: "Unrealistic salary", desc: "Salary range that is unusually high or structured like a scam" },
  { icon: FileSearch, label: "Vague requirements", desc: "No qualifications listed — legitimate jobs always specify them" },
  { icon: AlertTriangle, label: "Financial red flags", desc: "Terms like 'wire transfer', 'advance fee', 'training fee', 'upfront payment'" }
];

const STATS = [
  { value: "17,880+", label: "Training samples" },
  { value: "4", label: "ML models compared" },
  { value: "50,000", label: "TF-IDF features" },
  { value: "97%+", label: "Best model accuracy" },
  { value: "8", label: "Pipeline stages" },
  { value: "<200ms", label: "Average inference time" }
];

export default function AboutPage() {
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
            <Shield size={13} />
            About This Project
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white tracking-tight mb-6">
            Built to protect{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #4361f7, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              job seekers
            </span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            FakeJobDetector is a production-grade machine learning system trained on over 17,000 real and fake
            job postings. It combines NLP preprocessing, a four-model ensemble pipeline, and explainable AI
            to give you a transparent, evidence-backed verdict on any job posting in under 200 milliseconds.
          </p>
        </motion.div>
      </section>

      <section className="py-6 px-4 border-y border-white/[0.05]"
        style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {STATS.map((s, i) => (
            <motion.div key={s.label} {...fadeUp(i * 0.05)} className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">The Problem We Solve</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Fraudulent job postings cost job seekers time, money, and personal data every day.
              Human eyes miss patterns that machine learning catches reliably at scale.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div {...fadeUp(0.1)} className="card space-y-4">
              <div className="w-10 h-10 rounded-xl bg-danger-500/10 flex items-center justify-center">
                <AlertTriangle size={20} className="text-danger-500" />
              </div>
              <h3 className="text-xl font-bold text-white">The Scale of Job Fraud</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Fake job postings are used to harvest personal information, charge upfront fees, launder
                money through unwitting victims, and conduct identity theft. They are designed to look
                legitimate — making manual detection unreliable and time-consuming.
              </p>
              <p className="text-slate-400 text-sm leading-relaxed">
                Traditional red-flag lists are not enough. Fraudsters adapt quickly.
                A trained ML model learns the statistical patterns across thousands of cases
                and generalises to new scam variations automatically.
              </p>
            </motion.div>

            <motion.div {...fadeUp(0.15)} className="card space-y-4">
              <div className="w-10 h-10 rounded-xl bg-success-500/10 flex items-center justify-center">
                <CheckCircle size={20} className="text-success-500" />
              </div>
              <h3 className="text-xl font-bold text-white">Our Approach</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                We trained four different classification models on the Kaggle Fake Job Postings
                dataset — 17,880 labelled examples — and automatically selected the best performer
                by F1 score, since F1 balances precision and recall on the imbalanced class distribution.
              </p>
              <p className="text-slate-400 text-sm leading-relaxed">
                Beyond the model score, we layer on rule-based risk signals: email domain checks,
                urgency keyword detection, salary anomaly detection, and completeness analysis — giving
                you a full explanation alongside every verdict.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">ML Training Pipeline</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              8 stages from raw CSV to a deployed, queryable model — fully automated and reproducible
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_STEPS.map((step, i) => (
              <motion.div key={step.n} {...fadeUp(i * 0.06)} className="card glass-hover relative">
                <span
                  className="text-5xl font-black absolute top-4 right-4 leading-none select-none"
                  style={{ color: "rgba(67,97,247,0.08)" }}
                >
                  {step.n}
                </span>
                <p
                  className="text-xs font-bold mb-2"
                  style={{ color: "#4361f7" }}
                >
                  STEP {step.n}
                </p>
                <h3 className="text-sm font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Four Models, One Winner</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Every training run evaluates all four models and automatically activates the best.
              Admins can compare performance and switch the active model without redeployment.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {ML_MODELS.map((m, i) => (
              <motion.div key={m.name} {...fadeUp(i * 0.08)} className="card glass-hover">
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: `${m.color}18` }}
                  >
                    <Cpu size={19} style={{ color: m.color }} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white text-sm mb-1">{m.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">{m.desc}</p>
                    <span
                      className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ background: `${m.color}18`, color: m.color }}
                    >
                      Best at: {m.strength}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div {...fadeUp(0.3)} className="mt-8 card border border-brand-500/20 text-center py-8">
            <p className="text-slate-400 text-sm mb-2">Evaluation metrics for every model</p>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {["Accuracy", "Precision", "Recall", "F1 Score", "ROC-AUC", "Cross-Validation", "Training Time", "Inference Time"].map(m => (
                <span
                  key={m}
                  className="text-xs font-medium px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(67,97,247,0.08)", color: "#818cf8", border: "1px solid rgba(67,97,247,0.15)" }}
                >
                  {m}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Explainable Risk Signals</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              The model score alone is not enough. We explain exactly which signals triggered the verdict
              so you can make an informed decision.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {RISK_SIGNALS.map((s, i) => (
              <motion.div key={s.label} {...fadeUp(i * 0.07)} className="card glass-hover">
                <div className="w-9 h-9 rounded-xl bg-danger-500/10 flex items-center justify-center mb-4">
                  <s.icon size={17} className="text-danger-400" />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">{s.label}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Full Tech Stack</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Production-ready architecture with authentication, rate limiting, CI/CD, and Docker
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {TECH_STACK.map((t, i) => (
              <motion.div key={t.category} {...fadeUp(i * 0.08)} className="card glass-hover">
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: t.bg }}
                  >
                    <t.icon size={18} style={{ color: t.color }} />
                  </div>
                  <h3 className="font-semibold text-white">{t.category}</h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {t.items.map(item => (
                    <div key={item} className="flex items-center gap-2 text-xs text-slate-400">
                      <div className="w-1 h-1 rounded-full shrink-0" style={{ background: t.color }} />
                      {item}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Security Architecture</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Built with security-first principles throughout the entire stack
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Lock, title: "JWT Authentication", desc: "Access and refresh tokens with automatic rotation. Tokens expire and are validated on every protected request." },
              { icon: Shield, title: "Password Hashing", desc: "Bcrypt with salt rounds. Passwords are never stored in plain text anywhere in the system." },
              { icon: TrendingUp, title: "Rate Limiting", desc: "Per-endpoint rate limits: 30 predictions/hour, 20 logins/hour, 10 registrations/hour per IP." },
              { icon: FileSearch, title: "Input Validation", desc: "All user input is sanitized and validated server-side. File uploads are type-checked and size-limited to 16MB." },
              { icon: Database, title: "CORS Protection", desc: "Strict CORS policy — only the configured frontend origin is allowed to call the API." },
              { icon: GitBranch, title: "Audit Logging", desc: "Every admin action and authentication event is recorded with timestamp, IP address, and user agent." }
            ].map((item, i) => (
              <motion.div key={item.title} {...fadeUp(i * 0.06)} className="card glass-hover">
                <div className="w-9 h-9 rounded-xl bg-brand-500/10 flex items-center justify-center mb-4">
                  <item.icon size={17} className="text-brand-400" />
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
              <Shield size={26} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Try it yourself</h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto text-sm leading-relaxed">
              Paste any job posting and get a full analysis with confidence score, risk level,
              suspicious keywords, and safety recommendations — in under a second.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/register" className="btn-primary px-8 py-3">
                Create Free Account
                <ArrowRight size={16} />
              </Link>
              <Link href="/features" className="btn-ghost px-8 py-3">
                See All Features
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
