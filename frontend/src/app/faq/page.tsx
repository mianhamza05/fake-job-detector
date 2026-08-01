"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Shield, HelpCircle, Search, ArrowRight, ChevronDown,
  Brain, Lock, User, BarChart3, Upload, AlertTriangle,
  CheckCircle, Zap, MessageCircle, Mail
} from "lucide-react";
import PublicNav from "@/components/layout/PublicNav";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, delay }
});

const CATEGORIES = [
  { id: "all", label: "All Questions", icon: HelpCircle },
  { id: "general", label: "General", icon: Zap },
  { id: "analysis", label: "Analysis", icon: Brain },
  { id: "account", label: "Account", icon: User },
  { id: "security", label: "Security", icon: Lock },
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "technical", label: "Technical", icon: Upload }
];

const FAQS = [
  {
    category: "general",
    q: "What is FakeJobDetector?",
    a: "FakeJobDetector is an AI-powered web application that analyses job postings and determines whether they are real or fraudulent. It uses a machine learning pipeline trained on over 17,000 labelled job postings from the Kaggle Fake Job Postings dataset. The system combines NLP text analysis with rule-based risk signal detection to give you a transparent, evidence-backed verdict."
  },
  {
    category: "general",
    q: "Is FakeJobDetector free to use?",
    a: "Yes — completely free. Creating an account and running analyses costs nothing. There are no paid plans, no credit card required, and no hidden limits on how many analyses you can run."
  },
  {
    category: "general",
    q: "Do I need an account to use it?",
    a: "No. You can paste a job posting and get a full analysis result without any account. However, creating a free account lets you save your prediction history, access your personal dashboard, and view past results at any time."
  },
  {
    category: "general",
    q: "Who built this project?",
    a: "This project was built by Hamza Salahuddin, a computer science student, as a final-year portfolio project demonstrating full-stack development, machine learning, NLP, REST APIs, authentication, and production deployment. You can reach out via the Contact page."
  },
  {
    category: "general",
    q: "What types of job fraud does it detect?",
    a: "The system is trained to detect a wide range of fraudulent posting patterns — advance fee scams, data harvesting listings, work-from-home scams, money mule recruitment disguised as jobs, fake company impersonation, and identity theft attempts. It catches both obvious and subtle patterns."
  },
  {
    category: "analysis",
    q: "How does the analysis work?",
    a: "When you submit a job posting, the system first cleans the text — stripping HTML, removing URLs, lowercasing, removing stopwords, and lemmatizing. The cleaned text is then transformed into a 50,000-feature TF-IDF vector and scored by the active ML model. In parallel, a rule-based engine checks for specific risk signals like missing company info, suspicious email domains, and financial red-flag keywords. The final risk score combines both outputs."
  },
  {
    category: "analysis",
    q: "How accurate is the detection?",
    a: "The best-performing model achieves 97%+ accuracy and strong F1 score on the test split of the Kaggle dataset. Cross-validation confirms the result is not overfitted. That said, real-world performance depends on how complete the job posting is — the more fields you fill in, the better the analysis."
  },
  {
    category: "analysis",
    q: "What is the confidence score?",
    a: "The confidence score is the ML model's probability estimate for the predicted class. A 94% confidence for 'Fake' means the model is 94% confident the posting is fraudulent based on the text patterns it learned during training. Higher confidence means the posting strongly matches known patterns from the training data."
  },
  {
    category: "analysis",
    q: "What is the risk percentage?",
    a: "The risk percentage is a composite score combining three inputs: the ML model's fake probability (up to 40 points), the count of rule-based risk indicators detected (up to 40 points), and the number of suspicious keywords found (up to 20 points). It is capped at 100% and classified as Low (0–39%), Medium (40–69%), or High (70–100%)."
  },
  {
    category: "analysis",
    q: "What are risk indicators?",
    a: "Risk indicators are specific red flags the system detects independently of the ML model. Examples include: no company name provided, a personal email domain (Gmail, Yahoo) used as company contact, salary range that looks unrealistically high, no requirements listed, excessive urgency language, and financial red-flag terms like 'wire transfer' or 'advance fee'. Each indicator is shown with its severity level — Low, Medium, or High."
  },
  {
    category: "analysis",
    q: "Can I upload a file instead of pasting text?",
    a: "Yes. The Analyze page has a file upload tab that accepts PDF, DOCX, and TXT files up to 16MB. The system extracts all text from the file, parses it into structured fields, and runs the full analysis pipeline automatically. No manual copy-pasting needed."
  },
  {
    category: "analysis",
    q: "What if the job posting is in a language other than English?",
    a: "The ML model and TF-IDF vectorizer were trained exclusively on English text. Non-English postings will still receive a result but accuracy will be significantly lower. The rule-based risk signals will still function for structural checks like missing company info, email domain, and salary patterns."
  },
  {
    category: "analysis",
    q: "How long does an analysis take?",
    a: "Typically under 200 milliseconds for form submissions. File uploads may take slightly longer depending on file size and how much text needs to be extracted. The result page shows the exact processing time in milliseconds."
  },
  {
    category: "analysis",
    q: "The result says 'Real' but I still feel suspicious — what should I do?",
    a: "Always use the system as one layer of verification, not the only one. Even a 'Real' verdict should prompt you to independently verify the company on LinkedIn and their official website, confirm the job exists on their careers page, and never provide financial information before starting work. The safety tips section on every result page gives specific guidance."
  },
  {
    category: "account",
    q: "How do I create an account?",
    a: "Click 'Get Started' or 'Create Free Account' on the homepage, or go directly to /register. Enter a username, email address, and password. Your password must be at least 8 characters and include uppercase, lowercase, and a number. After registering you are immediately logged in and redirected to your dashboard."
  },
  {
    category: "account",
    q: "I forgot my password — what do I do?",
    a: "Go to the login page and click 'Forgot password?'. Enter your registered email address and you will receive a reset token. Paste the token into the reset form along with your new password. Reset tokens expire after 1 hour and are limited to 5 requests per hour per IP address."
  },
  {
    category: "account",
    q: "Can I change my email address?",
    a: "Yes. Go to your Profile page from the sidebar, update the email field, and click Save Changes. The system checks that the new email is not already in use before saving. You will need to use the new email to log in going forward."
  },
  {
    category: "account",
    q: "Can I delete my account?",
    a: "Account self-deletion is not available from the profile page in the current version. To have your account and data removed, send a request via the Contact page with your registered email address and it will be handled manually."
  },
  {
    category: "account",
    q: "What happens to my analyses if I delete my account?",
    a: "Predictions linked to your account will be disassociated but not automatically deleted from the system. If you want your prediction data fully removed, include that in your deletion request via the Contact page."
  },
  {
    category: "security",
    q: "How is my password stored?",
    a: "Passwords are hashed using Bcrypt before being stored in the database. The original password is never stored anywhere. Even if the database were compromised, passwords could not be recovered from the hashes without significant computational effort."
  },
  {
    category: "security",
    q: "How does authentication work?",
    a: "The system uses JWT (JSON Web Token) authentication. When you log in, you receive two tokens — a short-lived access token (expires in 1 hour) and a long-lived refresh token. The access token is sent with every API request in the Authorization header. When it expires, the client automatically uses the refresh token to get a new access token without logging you out."
  },
  {
    category: "security",
    q: "Is my submitted job data private?",
    a: "Analyses submitted without an account are saved in the database but not linked to any identity. Authenticated users' predictions are linked to their account and visible only to them and admins. No job data is shared with third parties or used to retrain the model automatically."
  },
  {
    category: "security",
    q: "Is there a limit on how many analyses I can run?",
    a: "The API enforces rate limiting at 30 predictions per hour per IP address to prevent abuse. Login attempts are limited to 20 per hour, registrations to 10 per hour, and password resets to 5 per hour. If you hit a limit you will see a clear error message and can try again after the window resets."
  },
  {
    category: "security",
    q: "Is the connection secure?",
    a: "When deployed on Vercel and Render, all traffic is served over HTTPS with TLS encryption. The API enforces strict CORS so only the configured frontend domain can make requests. Input is sanitized server-side before processing to prevent XSS and injection attacks."
  },
  {
    category: "dashboard",
    q: "What does the dashboard show?",
    a: "The main dashboard shows four stat cards (total analyses, fake detected, real verified, model accuracy), a 7-day activity line chart, a 6-month stacked bar chart of real vs fake, a risk distribution doughnut chart, a top-industries bar chart, and a recent predictions table with the 10 most recent analyses."
  },
  {
    category: "dashboard",
    q: "Is the dashboard personal or global?",
    a: "The main dashboard at /dashboard shows global system-wide statistics visible to all users. Your personal stats (how many analyses you have run, your own history) are shown in the sidebar profile section and the /history page."
  },
  {
    category: "dashboard",
    q: "Can I filter my prediction history?",
    a: "Yes. The /history page lets you filter by verdict (All / Fake / Real) and by risk level (All / High / Medium / Low). Results are paginated at 15 per page with next/previous navigation. Clicking any row takes you to the full result page for that prediction."
  },
  {
    category: "dashboard",
    q: "How far back does my history go?",
    a: "All predictions are stored permanently until you request deletion. There is no automatic expiry. Every analysis you run while logged in is saved and retrievable from /history at any time."
  },
  {
    category: "technical",
    q: "What ML models does the system use?",
    a: "The pipeline trains four models: Multinomial Naive Bayes, Logistic Regression (with L2 regularization and balanced class weights), Linear SVM (with Platt scaling for probability calibration), and Random Forest (200 trees, balanced weights). After training, the model with the highest F1 score is automatically selected as the active model."
  },
  {
    category: "technical",
    q: "Why F1 score and not accuracy for model selection?",
    a: "The Kaggle dataset is imbalanced — roughly 95% real jobs and 5% fake. A model that always predicts 'Real' would achieve 95% accuracy while being completely useless. F1 score balances precision and recall, penalizing models that miss fake jobs (low recall) or flag too many real ones (low precision). It is the correct metric for imbalanced binary classification."
  },
  {
    category: "technical",
    q: "What is TF-IDF and why is it used?",
    a: "TF-IDF (Term Frequency-Inverse Document Frequency) converts raw text into numerical vectors that the ML models can process. It weights words by how frequently they appear in a document relative to how common they are across all documents. Rare but important words like 'wire transfer' get higher weights than common words like 'work'. The vectorizer is trained on 50,000 features including bigrams."
  },
  {
    category: "technical",
    q: "Can the admin retrain the model with new data?",
    a: "Yes. The Admin panel has a Retrain button that triggers the full ML pipeline — data preprocessing, TF-IDF fitting, training all four models, evaluating each, selecting the best by F1, and updating the active model record in MongoDB. No command line or SSH is needed. The process takes 3–10 minutes depending on dataset size."
  },
  {
    category: "technical",
    q: "What tech stack is this built on?",
    a: "Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Chart.js, Zustand. Backend: Python 3.11, Flask 3, Flask-JWT-Extended, MongoEngine, Flask-Limiter. ML: Scikit-learn, NLTK, Pandas, NumPy, Joblib. Database: MongoDB. Deployment: Vercel (frontend), Render (backend), MongoDB Atlas (database)."
  },
  {
    category: "technical",
    q: "Is the source code available?",
    a: "The project is available on GitHub. You can view the full codebase, architecture, and documentation there. If you want to run it locally, the README contains complete step-by-step setup instructions for the backend, frontend, and ML training pipeline."
  }
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filtered = FAQS.filter(faq => {
    const matchesCategory = activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggle = (i: number) => setOpenIndex(openIndex === i ? null : i);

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
            <HelpCircle size={13} />
            Frequently Asked Questions
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-white tracking-tight mb-6">
            Got a{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #4361f7, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              question?
            </span>
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-xl mx-auto mb-10">
            Everything you need to know about FakeJobDetector — how it works, how accurate it is,
            how your data is handled, and more.
          </p>

          <div className="relative max-w-lg mx-auto">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              type="text"
              className="input-field pl-11 py-3.5 text-base"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setOpenIndex(null);
              }}
            />
          </div>
        </motion.div>
      </section>

      <section className="py-4 px-4 border-y border-white/[0.05]"
        style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2 py-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setOpenIndex(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeCategory === cat.id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white border border-white/[0.06] hover:border-white/[0.12]"
                }`}
                style={activeCategory === cat.id ? {} : { background: "rgba(255,255,255,0.03)" }}
              >
                <cat.icon size={14} />
                {cat.label}
                <span className="text-xs opacity-60">
                  {cat.id === "all"
                    ? FAQS.length
                    : FAQS.filter(f => f.category === cat.id).length}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto">
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                <Search size={28} className="text-slate-500" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
              <p className="text-sm text-slate-400">
                Try a different search term or select a different category.
              </p>
              <button
                onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}
                className="btn-ghost mt-6 text-sm px-5 py-2"
              >
                Clear filters
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${activeCategory}-${searchQuery}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              {searchQuery.trim() === "" && (
                <p className="text-xs text-slate-600 mb-6 text-center">
                  {filtered.length} question{filtered.length !== 1 ? "s" : ""}
                  {activeCategory !== "all" ? ` in ${CATEGORIES.find(c => c.id === activeCategory)?.label}` : " total"}
                </p>
              )}

              {filtered.map((faq, i) => (
                <motion.div
                  key={`${faq.category}-${i}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                  className="card glass-hover overflow-hidden"
                >
                  <button
                    onClick={() => toggle(i)}
                    className="w-full flex items-start justify-between gap-4 text-left"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background: "rgba(67,97,247,0.1)",
                          color: "#4361f7"
                        }}
                      >
                        <HelpCircle size={13} />
                      </div>
                      <p className="text-sm font-semibold text-white leading-relaxed">
                        {faq.q}
                      </p>
                    </div>
                    <motion.div
                      animate={{ rotate: openIndex === i ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="shrink-0 mt-0.5"
                    >
                      <ChevronDown size={17} className="text-slate-500" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {openIndex === i && (
                      <motion.div
                        key="answer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 mt-4 border-t border-white/[0.06] pl-9">
                          <p className="text-sm text-slate-400 leading-relaxed">{faq.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      <section className="py-24 px-4" style={{ background: "rgba(255,255,255,0.015)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">Still have questions?</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              If you didn't find what you were looking for, reach out directly.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
            <motion.a
              {...fadeUp(0.05)}
              href="mailto:hamzasalahuddinnn@gmail.com"
              className="card glass-hover flex flex-col items-center text-center gap-3 cursor-pointer"
              style={{ textDecoration: "none" }}
            >
              <div className="w-11 h-11 rounded-xl bg-brand-500/10 flex items-center justify-center">
                <Mail size={20} className="text-brand-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white mb-1">Email</p>
                <p className="text-xs text-slate-400 break-all">hamzasalahuddinnn@gmail.com</p>
              </div>
            </motion.a>

            <motion.a
              {...fadeUp(0.1)}
              href="https://wa.me/923160450097"
              target="_blank"
              rel="noopener noreferrer"
              className="card glass-hover flex flex-col items-center text-center gap-3 cursor-pointer"
              style={{ textDecoration: "none" }}
            >
              <div className="w-11 h-11 rounded-xl bg-success-500/10 flex items-center justify-center">
                <MessageCircle size={20} className="text-success-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white mb-1">WhatsApp</p>
                <p className="text-xs text-slate-400">+92 316 0450097</p>
              </div>
            </motion.a>

            <motion.div
              {...fadeUp(0.15)}
              className="card flex flex-col items-center text-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl bg-warning-500/10 flex items-center justify-center">
                <HelpCircle size={20} className="text-warning-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white mb-1">Contact Page</p>
                <Link
                  href="/contact"
                  className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
                >
                  Open contact form
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            {...fadeUp()}
            className="card border border-brand-500/20 py-16"
            style={{ background: "linear-gradient(135deg, rgba(67,97,247,0.04), transparent)" }}
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}
            >
              <Shield size={26} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to check a job posting?
            </h2>
            <p className="text-slate-400 mb-10 max-w-xl mx-auto text-sm leading-relaxed">
              No account required for your first analysis. Paste the job details and get a full
              fraud verdict with risk score and explanation in under a second.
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
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #4361f7, #2d3fed)" }}
            >
              <Shield size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-white">FakeJobDetector</span>
          </div>
          <div className="flex gap-6">
            {["About", "Features", "FAQ", "Contact"].map(l => (
              <Link
                key={l}
                href={`/${l.toLowerCase()}`}
                className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
              >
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
