"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type LogLevel = "benign" | "suspicious" | "malicious";

type LogItem = {
  id: string;
  time: string;
  level: LogLevel;
  deviceId: string;
  deviceName: string;
  appId: string;
  appName: string;
  source?: string;
  message: string;
};

// Sample log data
const ALL_LOGS: LogItem[] = [
  {
    id: "g-001",
    time: "2026-02-02 18:20:12",
    level: "suspicious",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "ssh",
    appName: "SSH",
    source: "45.77.x.x",
    message: "Multiple failed SSH login attempts detected.",
  },
  {
    id: "g-002",
    time: "2026-02-02 18:21:40",
    level: "malicious",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "ssh",
    appName: "SSH",
    source: "45.77.x.x",
    message:
      "Successful login after failures followed by privilege escalation.",
  },
  {
    id: "g-003",
    time: "2026-02-02 18:12:33",
    level: "suspicious",
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    appId: "nginx",
    appName: "Nginx",
    source: "203.0.113.10",
    message: "High HTTP request rate from single IP (possible scanning).",
  },
  {
    id: "g-004",
    time: "2026-02-02 18:13:10",
    level: "malicious",
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    appId: "nginx",
    appName: "Nginx",
    source: "203.0.113.10",
    message: "Attempted path traversal attack detected.",
  },
  {
    id: "g-005",
    time: "2026-02-02 17:55:10",
    level: "benign",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "auth",
    appName: "Auth Service",
    source: "10.1.1.20",
    message: "User login successful.",
  },
];

function LevelBadge({ level }: { level: LogLevel }) {
  const cls =
    level === "benign"
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : level === "suspicious"
        ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
        : "bg-rose-500/15 text-rose-300 ring-rose-500/30";

  const label =
    level === "benign"
      ? "Benign"
      : level === "suspicious"
        ? "Suspicious"
        : "Malicious";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-1 text-xs ring-1 ${cls}`}
    >
      {label}
    </span>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-zinc-900/60 ring-1 ring-white/10 p-4">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Chip({ text, onRemove }: { text: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1 text-xs ring-1 ring-white/10">
      <span className="text-zinc-200">{text}</span>
      <button
        type="button"
        onClick={onRemove}
        className="text-zinc-400 hover:text-zinc-200"
        aria-label={`Remove ${text}`}
      >
        ✕
      </button>
    </span>
  );
}

export default function AllLogsPage() {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [search, setSearch] = useState("");

  // Selected filters (chips)
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [selectedApps, setSelectedApps] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<LogLevel[]>([]);

  // Temporary dropdown values (show currently selecting)
  const [devicePick, setDevicePick] = useState("");
  const [appPick, setAppPick] = useState("");
  const [levelPick, setLevelPick] = useState<LogLevel | "">("");

  const deviceOptions = useMemo(
    () => Array.from(new Set(ALL_LOGS.map((l) => l.deviceName))).sort(),
    [],
  );

  const appOptions = useMemo(
    () => Array.from(new Set(ALL_LOGS.map((l) => l.appName))).sort(),
    [],
  );

  const filteredLogs = useMemo(() => {
    let logs = [...ALL_LOGS];

    // Search across message/device/app/source
    const q = search.trim().toLowerCase();
    if (q) {
      logs = logs.filter((l) => {
        return (
          l.message.toLowerCase().includes(q) ||
          l.deviceName.toLowerCase().includes(q) ||
          l.appName.toLowerCase().includes(q) ||
          (l.source ? l.source.toLowerCase().includes(q) : false)
        );
      });
    }

    // Filters
    if (selectedDevices.length > 0) {
      logs = logs.filter((l) => selectedDevices.includes(l.deviceName));
    }
    if (selectedApps.length > 0) {
      logs = logs.filter((l) => selectedApps.includes(l.appName));
    }
    if (selectedLevels.length > 0) {
      logs = logs.filter((l) => selectedLevels.includes(l.level));
    }

    // Sort by time string (works because format is YYYY-MM-DD HH:mm:ss)
    //check with real data later********
    logs.sort((a, b) =>
      sortOrder === "newest"
        ? b.time.localeCompare(a.time)
        : a.time.localeCompare(b.time),
    );

    return logs;
  }, [search, selectedDevices, selectedApps, selectedLevels, sortOrder]);

  const total = ALL_LOGS.length;
  const benign = ALL_LOGS.filter((l) => l.level === "benign").length;
  const suspicious = ALL_LOGS.filter((l) => l.level === "suspicious").length;
  const malicious = ALL_LOGS.filter((l) => l.level === "malicious").length;

  function addDevice(name: string) {
    if (!name) return;
    setSelectedDevices((prev) =>
      prev.includes(name) ? prev : [...prev, name],
    );
    setDevicePick("");
  }

  function addApp(name: string) {
    if (!name) return;
    setSelectedApps((prev) => (prev.includes(name) ? prev : [...prev, name]));
    setAppPick("");
  }

  function addLevel(level: LogLevel | "") {
    if (!level) return;
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev : [...prev, level],
    );
    setLevelPick("");
  }

  function clearAllFilters() {
    setSelectedDevices([]);
    setSelectedApps([]);
    setSelectedLevels([]);
    setSearch("");
    setSortOrder("newest");
    setDevicePick("");
    setAppPick("");
    setLevelPick("");
  }

  const activeFilterCount =
    selectedDevices.length + selectedApps.length + selectedLevels.length;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">All Logs</h1>
            <p className="text-sm text-zinc-400">
              Global view of events across all devices and applications
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-zinc-200"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Summary */}
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard label="Total Events" value={total} />
          <StatCard label="Benign" value={benign} />
          <StatCard label="Suspicious" value={suspicious} />
          <StatCard label="Malicious" value={malicious} />
        </section>

        {/* Controls (keep design clean) */}
        <section className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 p-4 space-y-4">
          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs (message, device, app, IP)…"
              className="w-full sm:max-w-md rounded-xl bg-zinc-950 px-4 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
            />

            <div className="flex items-center gap-2 justify-end">
              <span className="text-sm text-zinc-400">Sort by</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="rounded-xl bg-zinc-900 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {/* will fix this later**** */}
          {/* Dropdown picks (++ to chip list) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Device picker */}
            <div className="flex gap-2">
              <select
                value={devicePick}
                onChange={(e) => setDevicePick(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              >
                <option value="">Filter by device…</option>
                {deviceOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => addDevice(devicePick)}
                className="shrink-0 rounded-xl bg-zinc-900 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Add
              </button>
            </div>

            {/* App picker */}
            <div className="flex gap-2">
              <select
                value={appPick}
                onChange={(e) => setAppPick(e.target.value)}
                className="w-full rounded-xl bg-zinc-950 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              >
                <option value="">Filter by application…</option>
                {appOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => addApp(appPick)}
                className="shrink-0 rounded-xl bg-zinc-900 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Add
              </button>
            </div>

            {/* Classification picker */}
            <div className="flex gap-2">
              <select
                value={levelPick}
                onChange={(e) => setLevelPick(e.target.value as any)}
                className="w-full rounded-xl bg-zinc-950 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
              >
                <option value="">Filter by classification…</option>
                <option value="benign">Benign</option>
                <option value="suspicious">Suspicious</option>
                <option value="malicious">Malicious</option>
              </select>
              <button
                type="button"
                onClick={() => addLevel(levelPick)}
                className="shrink-0 rounded-xl bg-zinc-900 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Add
              </button>
            </div>
          </div>

          {/* Selected chips */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedDevices.map((d) => (
              <Chip
                key={`dev-${d}`}
                text={`Device: ${d}`}
                onRemove={() =>
                  setSelectedDevices((prev) => prev.filter((x) => x !== d))
                }
              />
            ))}

            {selectedApps.map((a) => (
              <Chip
                key={`app-${a}`}
                text={`App: ${a}`}
                onRemove={() =>
                  setSelectedApps((prev) => prev.filter((x) => x !== a))
                }
              />
            ))}

            {selectedLevels.map((l) => (
              <Chip
                key={`lvl-${l}`}
                text={`Class: ${l}`}
                onRemove={() =>
                  setSelectedLevels((prev) => prev.filter((x) => x !== l))
                }
              />
            ))}

            {activeFilterCount > 0 || search.trim() ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto rounded-xl bg-zinc-900 px-3 py-2 text-xs ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Clear all
              </button>
            ) : null}
          </div>
        </section>

        {/* Log list*/}
        <section className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-semibold">Event Timeline</h2>
            <p className="text-sm text-zinc-400">
              Showing {filteredLogs.length} / {ALL_LOGS.length}
            </p>
          </div>

          <div className="divide-y divide-white/5">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="px-5 py-4 hover:bg-white/5 transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-400">
                      {log.time}
                      {log.source ? (
                        <span className="text-zinc-600"> • {log.source}</span>
                      ) : null}
                    </p>

                    <p className="mt-1 text-sm">{log.message}</p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Device:{" "}
                      <Link
                        href={`/devices/${log.deviceId}`}
                        className="text-zinc-300 hover:underline"
                      >
                        {log.deviceName}
                      </Link>
                      {" • "}
                      App:{" "}
                      <Link
                        href={`/devices/${log.deviceId}/apps/${log.appId}`}
                        className="text-zinc-300 hover:underline"
                      >
                        {log.appName}
                      </Link>
                      {" • "}Event ID: {log.id}
                    </p>
                  </div>

                  <LevelBadge level={log.level} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs text-zinc-500">
          Tip: Add multiple filters to narrow down investigation quickly.
        </p>
      </main>
    </div>
  );
}
