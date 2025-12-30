"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCcw, ShieldCheck, Bug } from "lucide-react";
import Sidebar from "@/components/ui/layout/Sidebar";

interface Finding {
  id: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  recommendation?: string;
  risk_score?: number;
}

export default function FindingsPage() {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const fetchFindings = async () => {
    const tenantId = localStorage.getItem("tenant_id");
    if (!tenantId) return;

    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/findings?tenant_id=${tenantId}`);
      const data = await res.json();
      const normalized = Array.isArray(data)
        ? data
        : Array.isArray(data.findings)
        ? data.findings
        : [];
      setFindings(normalized);
    } catch (err) {
      console.error("Error fetching findings:", err);
      setFindings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFindings();
  }, []);

  const filteredFindings =
    filter === "all"
      ? findings
      : findings.filter((f) => f.severity === filter);

  const severityColors = {
    low: "bg-green-500/10 text-green-400 border border-green-500/20",
    medium: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
    high: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    critical: "bg-red-500/10 text-red-400 border border-red-500/20",
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-[#0f1115] text-gray-900 dark:text-gray-100">
      <Sidebar />

      {/* الحل هنا → margin-left ثابت يساوي عرض الـ Sidebar */}
      <main className="flex-1 ml-60 px-10 py-10 transition-all">
        {/* Header */}
        <header className="flex justify-between items-center mb-10 border-b border-gray-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Findings</h1>
            <p className="text-sm text-gray-400">
              Vulnerabilities and exposures identified during scans
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={fetchFindings}
              className="bg-gray-700 hover:bg-gray-800 text-white flex items-center gap-2"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </header>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 mb-6">
          {["all", "low", "medium", "high", "critical"].map((level) => (
            <Button
              key={level}
              onClick={() => setFilter(level)}
              className={`capitalize px-4 py-1 rounded-full border ${
                filter === level
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              }`}
            >
              {level}
            </Button>
          ))}
        </div>

        {/* States */}
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-10 bg-gray-200 dark:bg-gray-800 rounded-lg"
              ></div>
            ))}
          </div>
        ) : filteredFindings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <ShieldCheck className="w-12 h-12 text-gray-400 mb-4" />
            <p>No vulnerabilities found for this tenant.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl shadow-md bg-white dark:bg-[#1b1f27] border border-gray-800/50">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 dark:bg-[#222833] text-gray-600 dark:text-gray-300 text-left">
                <tr>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Severity</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {filteredFindings.map((f, i) => (
                  <tr
                    key={f.id || i}
                    className="border-t border-gray-800 hover:bg-gray-50 dark:hover:bg-[#2b3140] transition-colors"
                  >
                    <td className="px-6 py-3 flex items-center gap-2">
                      <Bug className="w-4 h-4 text-blue-400" />
                      <span>{f.category || "Uncategorized"}</span>
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-semibold ${
                          severityColors[f.severity] || severityColors.low
                        }`}
                      >
                        {f.severity}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-300">
                      {f.description || "—"}
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-400 italic">
                      {f.recommendation || "No recommendation provided."}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
