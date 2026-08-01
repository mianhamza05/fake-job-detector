"use client";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import type { TrendDataPoint } from "@/types";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: "#94a3b8", font: { family: "Inter", size: 12 }, boxWidth: 10, padding: 16 }
    },
    tooltip: {
      backgroundColor: "#1a1d27",
      borderColor: "rgba(255,255,255,0.08)",
      borderWidth: 1,
      titleColor: "#f8fafc",
      bodyColor: "#94a3b8",
      padding: 10,
      cornerRadius: 10
    }
  },
  scales: {
    x: {
      grid: { color: "rgba(255,255,255,0.04)" },
      ticks: { color: "#64748b", font: { family: "Inter", size: 11 } }
    },
    y: {
      grid: { color: "rgba(255,255,255,0.04)" },
      ticks: { color: "#64748b", font: { family: "Inter", size: 11 } },
      beginAtZero: true
    }
  }
};

interface WeeklyChartProps {
  data: TrendDataPoint[];
}

export function WeeklyLineChart({ data }: WeeklyChartProps) {
  const labels = data.map(d => d.date || d.month || "");
  return (
    <div style={{ height: 220 }}>
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Total",
              data: data.map(d => d.total),
              borderColor: "#4361f7",
              backgroundColor: "rgba(67,97,247,0.08)",
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#4361f7",
              pointRadius: 3,
              pointHoverRadius: 5
            },
            {
              label: "Fake",
              data: data.map(d => d.fake),
              borderColor: "#ef4444",
              backgroundColor: "rgba(239,68,68,0.05)",
              fill: true,
              tension: 0.4,
              pointBackgroundColor: "#ef4444",
              pointRadius: 3,
              pointHoverRadius: 5
            }
          ]
        }}
        options={chartDefaults as any}
      />
    </div>
  );
}

interface RiskDoughnutProps {
  data: { low: number; medium: number; high: number };
}

export function RiskDoughnutChart({ data }: RiskDoughnutProps) {
  return (
    <div style={{ height: 220 }}>
      <Doughnut
        data={{
          labels: ["Low Risk", "Medium Risk", "High Risk"],
          datasets: [{
            data: [data.low, data.medium, data.high],
            backgroundColor: [
              "rgba(34,197,94,0.8)",
              "rgba(245,158,11,0.8)",
              "rgba(239,68,68,0.8)"
            ],
            borderColor: [
              "rgba(34,197,94,1)",
              "rgba(245,158,11,1)",
              "rgba(239,68,68,1)"
            ],
            borderWidth: 1,
            hoverOffset: 4
          }]
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: {
              position: "bottom" as const,
              labels: {
                color: "#94a3b8",
                font: { family: "Inter", size: 12 },
                boxWidth: 10,
                padding: 14
              }
            },
            tooltip: (chartDefaults as any).plugins.tooltip
          }
        }}
      />
    </div>
  );
}

interface IndustryBarProps {
  data: { industry: string; count: number }[];
}

export function IndustryBarChart({ data }: IndustryBarProps) {
  return (
    <div style={{ height: 220 }}>
      <Bar
        data={{
          labels: data.map(d => d.industry.length > 18 ? d.industry.slice(0, 18) + "…" : d.industry),
          datasets: [{
            label: "Predictions",
            data: data.map(d => d.count),
            backgroundColor: "rgba(67,97,247,0.7)",
            borderColor: "rgba(67,97,247,1)",
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false
          }]
        }}
        options={chartDefaults as any}
      />
    </div>
  );
}

interface FakeRealBarProps {
  data: TrendDataPoint[];
}

export function FakeRealBarChart({ data }: FakeRealBarProps) {
  const labels = data.map(d => d.date || d.month || "");
  return (
    <div style={{ height: 220 }}>
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: "Real",
              data: data.map(d => d.real),
              backgroundColor: "rgba(34,197,94,0.7)",
              borderColor: "rgba(34,197,94,1)",
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            },
            {
              label: "Fake",
              data: data.map(d => d.fake),
              backgroundColor: "rgba(239,68,68,0.7)",
              borderColor: "rgba(239,68,68,1)",
              borderWidth: 1,
              borderRadius: 4,
              borderSkipped: false
            }
          ]
        }}
        options={{ ...(chartDefaults as any), scales: { ...(chartDefaults as any).scales } }}
      />
    </div>
  );
}
