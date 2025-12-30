"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { RefreshCcw, PlayCircle, Activity } from "lucide-react";

interface Scan {
  id: string;
  tenant_id?: string;
  started_at?: string;
  finished_at?: string;
  total_findings: number;
  highest_risk_score: number;
  status: "completed" | "running" | "failed";
}

export default function ScansPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const tenantId =
    typeof window !== "undefined" ? localStorage.getItem("tenant_id") : null;

  // -----------------------------
  // Fetch scans
  // -----------------------------
  const fetchScans = async () => {
    if (!tenantId) return;
    setLoading(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/scans?tenant_id=${tenantId}`);
      const data = await res.json();
      setScans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load scans:", err);
      setScans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  // -----------------------------
  // Run new scan
  // -----------------------------
  const handleRunScan = async () => {
    if (!tenantId) return alert("Tenant not found.");

    setRunning(true);
    try {
      await fetch("http://127.0.0.1:8000/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenant_id: tenantId }),
      });
      alert("Scan started successfully!");
      await fetchScans();
    } catch (err) {
      alert("Error starting scan.");
    } finally {
      setRunning(false);
    }
  };

  // -----------------------------
  // Format Date (shows finished_at first, fallback to started_at)
  // -----------------------------
  const formatDate = (scan: Scan) => {
    const dateStr = scan.finished_at || scan.started_at;
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return isNaN(date.getTime())
      ? "—"
      : date.toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        });
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-400 border border-green-500/20";
      case "running":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse";
      case "failed":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border border-gray-500/20";
    }
  };

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen bg-gray-50 dark:bg-[#0f1115] text-gray-900 dark:text-gray-100 px-10 py-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-10 border-b border-gray-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Scans</h1>
            <p className="text-sm text-gray-400 mt-1">
              Review all past vulnerability scans and their results
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={fetchScans}
              disabled={loading}
              className="bg-gray-700 hover:bg-gray-800 text-white flex items-center gap-2"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              onClick={handleRunScan}
              disabled={running}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <PlayCircle className={`w-4 h-4 ${running ? "animate-spin" : ""}`} />
              {running ? "Running..." : "Run Scan"}
            </Button>
          </div>
        </header>

        {/* Loading skeleton */}
        {loading ? (
          <div className="animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 dark:bg-gray-800 rounded-lg mb-3"></div>
            ))}
          </div>
        ) : scans.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <Activity className="w-10 h-10 text-gray-400 mb-3" />
            <p>No scans found for this tenant.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl shadow-md bg-white dark:bg-[#1b1f27] border border-gray-800/50">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 dark:bg-[#222833] text-gray-600 dark:text-gray-300 text-left">
                <tr>
                  <th className="px-6 py-3 font-medium">Scan ID</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Total Findings</th>
                  <th className="px-6 py-3 font-medium">Highest Risk</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {scans.map((scan, i) => (
                  <tr
                    key={scan.id || i}
                    className="border-t border-gray-800 hover:bg-gray-50 dark:hover:bg-[#2b3140] transition-colors"
                  >
                    <td className="px-6 py-3 font-mono text-sm text-blue-400">
                      {scan.id}
                    </td>
                    <td className="px-6 py-3">{formatDate(scan)}</td>
                    <td className="px-6 py-3 font-semibold text-gray-300">
                      {scan.total_findings ?? 0}
                    </td>
                    <td
                      className={`px-6 py-3 font-semibold ${
                        scan.highest_risk_score > 5
                          ? "text-red-400"
                          : scan.highest_risk_score > 0
                          ? "text-yellow-400"
                          : "text-green-400"
                      }`}
                    >
                      {scan.highest_risk_score ?? 0}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 text-xs rounded-full ${statusColor(
                          scan.status
                        )}`}
                      >
                        {scan.status}
                      </span>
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
