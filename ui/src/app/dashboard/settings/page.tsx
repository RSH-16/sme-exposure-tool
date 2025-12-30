"use client";
import { useEffect, useState } from "react";
import Sidebar from "@/components/ui/layout/Sidebar";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const storedEmail = localStorage.getItem("user_email");
    if (storedEmail) setEmail(storedEmail);
  }, []);

  const handleSave = () => {
    localStorage.setItem("user_email", email);
    alert("Settings saved locally.");
  };

  const handleLogout = () => {
    localStorage.removeItem("tenant_id");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_email");
    window.location.href = "/login";
  };

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen bg-gray-50 dark:bg-[#0f1115] text-gray-900 dark:text-gray-100 px-10 py-10">
        <header className="flex justify-between items-center mb-10 border-b border-gray-800 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-sm text-gray-400 mt-1">
              Manage your account preferences
            </p>
          </div>
        </header>

        <div className="max-w-lg space-y-6 bg-white dark:bg-[#1b1f27] rounded-2xl p-8 border border-gray-800/50 shadow-md">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              className="w-full rounded-lg bg-gray-100 dark:bg-[#222833] px-4 py-2 text-sm border border-gray-700/40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              className="w-full rounded-lg bg-gray-100 dark:bg-[#222833] px-4 py-2 text-sm border border-gray-700/40 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="pt-4 flex flex-col gap-3">
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white w-full"
            >
              Save Settings
            </Button>

            <Button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white w-full"
            >
              Logout
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
