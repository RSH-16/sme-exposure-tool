"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/layout/Sidebar";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import {
  Activity,
  Shield,
  Bug,
  Server,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/dashboard");
        const json = await res.json();

        // ✅ خزّن tenant_id إذا موجود
        if (json.tenant_id) {
          localStorage.setItem("tenant_id", json.tenant_id);
        }

        setData(json);
      } catch (err) {
        console.error("Dashboard fetch failed", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-gray-400 animate-pulse">
        Loading ExposureLite dashboard...
      </div>
    );

  // ✅ القيم الأساسية — متوافقة مع الرد من الباك إند
  const activeAssets = data.stats?.total_assets ?? 0;
  const totalFindings = data.stats?.total_findings ?? 0;
  const avgRisk = data.stats?.max_risk?.toFixed(1) ?? "0.0";

  // ✅ استخراج آخر فحص من قائمة الـ scans إن وُجد
  let lastScan = "No scans yet";
  if (data.trend?.length > 0) {
    const lastEntry = data.trend[data.trend.length - 1];
    lastScan = lastEntry?.month || "No scans yet";
  }

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#0f1115] dark:to-[#161a22] text-gray-900 dark:text-gray-100 px-10 py-10 space-y-12 transition-all">
        
        {/* HEADER */}
        <header className="border-b border-gray-300 dark:border-gray-800 pb-6">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-500 to-purple-600 text-transparent bg-clip-text">
            Security Intelligence Dashboard
          </h1>
        </header>

        {/* KPI CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Active Assets",
              value: activeAssets,
              color: "from-green-500 to-emerald-600",
              icon: <Server className="w-6 h-6 text-white" />,
            },
            {
              title: "Total Findings",
              value: totalFindings,
              color: "from-amber-400 to-orange-500",
              icon: <Bug className="w-6 h-6 text-white" />,
            },
            {
              title: "Average Risk",
              value: avgRisk,
              color: "from-red-400 to-rose-600",
              icon: <Shield className="w-6 h-6 text-white" />,
            },
            {
              title: "Last Scan",
              value: lastScan,
              color: "from-blue-400 to-indigo-600",
              icon: <Activity className="w-6 h-6 text-white" />,
            },
          ].map((card, i) => (
            <div
              key={i}
              className={`p-6 rounded-3xl shadow-lg bg-gradient-to-br ${card.color} text-white transform hover:scale-[1.02] transition-all duration-300`}
            >
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-sm opacity-80">{card.title}</span>
                  <span className="text-3xl font-bold mt-1">{card.value}</span>
                </div>
                <div className="p-3 bg-white/20 rounded-xl">{card.icon}</div>
              </div>
            </div>
          ))}
        </section>

        {/* ANALYTICS GRID */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-10">
          {/* RISK DISTRIBUTION */}
          <div className="p-6 bg-white dark:bg-[#1b1f27] rounded-3xl shadow-md border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Risk Distribution by Asset
            </h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.asset_risks || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="asset" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Bar dataKey="risk_score" radius={[8, 8, 0, 0]}>
                  {(data.asset_risks || []).map((_: any, i: number) => (
                    <Cell
                      key={i}
                      fill={["#10b981", "#facc15", "#ef4444"][i % 3]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* TREND */}
          <div className="p-6 bg-white dark:bg-[#1b1f27] rounded-3xl shadow-md border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Findings Trend Over Time
            </h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data.trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="findings"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* PIE */}
          <div className="p-6 bg-white dark:bg-[#1b1f27] rounded-3xl shadow-md border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Findings by Category
            </h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.categories || []}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  labelLine={false}
                  label={({ percent }) =>
                    percent != null ? `${(percent * 100).toFixed(0)}%` : ""
                  }
                >
                  {(data.categories || []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </div>
  );
}
