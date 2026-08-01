import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: {
    default: "FakeJobDetector — AI-Powered Job Fraud Detection",
    template: "%s | FakeJobDetector"
  },
  description:
    "Instantly detect fraudulent job postings using machine learning. Protect yourself from job scams with AI-powered analysis.",
  keywords: ["fake job", "job fraud detection", "AI", "machine learning", "NLP", "job scam"],
  authors: [{ name: "FakeJobDetector Team" }],
  openGraph: {
    title: "FakeJobDetector — AI-Powered Job Fraud Detection",
    description: "Instantly detect fraudulent job postings using machine learning.",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1a1d27",
              color: "#f8fafc",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "12px",
              fontSize: "14px",
              fontFamily: "Inter, sans-serif"
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#0f1117" }
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#0f1117" }
            }
          }}
        />
      </body>
    </html>
  );
}
