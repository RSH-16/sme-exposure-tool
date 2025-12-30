"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Plus, RefreshCcw, Globe, Server, AlertCircle } from "lucide-react";

interface Asset {
  id?: string;
  tenant_id: string;
  type: string;
  value: string;
  is_active: boolean;
  last_scan?: string | null;
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ type: "domain", value: "" });

  // -----------------------------
  // Fetch Assets
  // -----------------------------
  useEffect(() => {
    (async () => {
      const tenantId = localStorage.getItem("tenant_id");
      if (!tenantId) return;

      try {
        // ✅ استخدم المسار الصحيح (GET /assets?tenant_id=)
        const res = await fetch(`http://127.0.0.1:8000/assets?tenant_id=${tenantId}`);
        const data = await res.json();
        setAssets(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load assets", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // -----------------------------
  // Add Asset (Fixed JSON)
  // -----------------------------
  const handleAddAsset = async () => {
    const tenantId = localStorage.getItem("tenant_id");
    if (!tenantId || !form.value.trim()) return;

    try {
const payload = {
  tenant_id: tenantId,
  name: form.value.trim(),      // ✅ أضف هذا السطر لو مش موجود
  type: form.type.toLowerCase(),
  value: form.value.trim(),
  is_active: true,
  last_scan: null
};

      const res = await fetch("http://127.0.0.1:8000/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Asset add failed:", errText);
        alert("Failed to add asset: " + errText);
        return;
      }

      setShowModal(false);
      window.location.reload();
    } catch (err) {
      console.error("Error adding asset:", err);
      alert("Error adding asset. Check console for details.");
    }
  };

  // -----------------------------
  // Format Scan Time
  // -----------------------------
  const formatDate = (str?: string | null) =>
    str
      ? new Date(str).toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "—";

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen bg-gray-50 dark:bg-[#0f1115] px-10 py-10 text-gray-900 dark:text-gray-100">
        {/* Header */}
        <header className="flex justify-between items-center mb-10 border-b border-gray-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Assets</h1>
            <p className="text-sm text-gray-400 mt-1">
              Manage and monitor your organization’s assets
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={() => window.location.reload()}
              className="bg-gray-700 hover:bg-gray-800 text-white flex items-center gap-2"
            >
              <RefreshCcw className="w-4 h-4" />
              Refresh
            </Button>
            <Button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Asset
            </Button>
          </div>
        </header>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-lg mb-3"></div>
            <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-lg mb-3"></div>
            <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-lg mb-3"></div>
          </div>
        ) : assets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <AlertCircle className="w-10 h-10 text-gray-400 mb-3" />
            <p>No assets found for this tenant.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl shadow-md bg-white dark:bg-[#1b1f27] border border-gray-800/50">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 dark:bg-[#222833] text-gray-600 dark:text-gray-300 text-left">
                <tr>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Value</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Last Scan</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a, i) => (
                  <tr
                    key={a.id || i}
                    className="border-t border-gray-800 hover:bg-gray-50 dark:hover:bg-[#2b3140] transition-colors"
                  >
                    <td className="px-6 py-3 flex items-center gap-2">
                      {a.type === "domain" || a.type === "website" ? (
                        <Globe className="w-4 h-4 text-blue-400" />
                      ) : (
                        <Server className="w-4 h-4 text-green-400" />
                      )}
                      <span className="capitalize">{a.type}</span>
                    </td>
                    <td className="px-6 py-3 font-medium">{a.value}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-semibold ${
                          a.is_active
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        }`}
                      >
                        {a.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-400">
                      {formatDate(a.last_scan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Asset Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-[#1b1f27] p-8 rounded-3xl shadow-2xl w-[400px] border border-gray-700">
              <h2 className="text-xl font-semibold mb-4 text-center">
                Add New Asset
              </h2>
              <div className="flex flex-col gap-4">
                <label className="text-sm text-gray-400">Asset Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option value="domain">Domain</option>
                  <option value="ip">IP Address</option>
                  <option value="website">Website</option>
                </select>

                <label className="text-sm text-gray-400">Asset Value</label>
                <input
                  type="text"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="e.g. example.com"
                  className="bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 text-sm outline-none"
                />

                <div className="flex justify-end gap-3 mt-4">
                  <Button
                    onClick={() => setShowModal(false)}
                    className="bg-gray-600 hover:bg-gray-700 text-white"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddAsset}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
