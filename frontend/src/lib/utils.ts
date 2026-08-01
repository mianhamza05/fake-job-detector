import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function getRiskColor(risk: "low" | "medium" | "high" | string): string {
  switch (risk) {
    case "high": return "text-danger-500";
    case "medium": return "text-warning-500";
    case "low": return "text-success-500";
    default: return "text-gray-400";
  }
}

export function getRiskBg(risk: "low" | "medium" | "high" | string): string {
  switch (risk) {
    case "high": return "bg-danger-500/10 border-danger-500/20 text-danger-500";
    case "medium": return "bg-warning-500/10 border-warning-500/20 text-warning-500";
    case "low": return "bg-success-500/10 border-success-500/20 text-success-500";
    default: return "bg-gray-500/10 border-gray-500/20 text-gray-400";
  }
}

export function getLabelColor(label: "real" | "fake" | string): string {
  return label === "fake"
    ? "bg-danger-500/10 border-danger-500/20 text-danger-500"
    : "bg-success-500/10 border-success-500/20 text-success-500";
}

export function truncate(str: string, max: number): string {
  if (!str) return "";
  return str.length > max ? `${str.slice(0, max)}...` : str;
}

export function highlightKeywords(text: string, keywords: string[]): string {
  if (!text || !keywords.length) return text;
  const escaped = keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  return text.replace(pattern, `<mark class="bg-danger-500/30 text-danger-300 rounded px-0.5">$1</mark>`);
}
