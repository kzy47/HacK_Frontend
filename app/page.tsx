"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type DeviceStatus = "online" | "offline";

type Device = {
  id: string;
  name: string;
  hostname: string;
  ip: string;
  status: DeviceStatus;
  lastActivity: string;
  os: string;
  agent: string;
  owner: string;
  location: string;

  // dashboard stats (can stay 0 for new devices)
  apps: number;
  logs24h: number;
  suspicious24h: number;
  malicious24h: number;
};

const initialDevices: Device[] = [
  {
    id: "pc-001",
    name: "Analyst-PC-01",
    hostname: "analyst-pc-01.local",
    ip: "192.168.1.12",
    status: "online",
    lastActivity: "2 min ago",
    os: "Windows 11 Pro",
    agent: "Log Agent v1.3.2",
    owner: "Security Team",
    location: "SOC Room",
    apps: 6,
    logs24h: 1240,
    suspicious24h: 6,
    malicious24h: 1,
  },
  {
    id: "srv-002",
    name: "Web-Server-02",
    hostname: "web-server-02.internal",
    ip: "10.0.0.21",
    status: "online",
    lastActivity: "8 min ago",
    os: "Ubuntu 22.04 LTS",
    agent: "Log Agent v1.3.2",
    owner: "Platform Team",
    location: "DC Rack A3",
    apps: 4,
    logs24h: 3420,
    suspicious24h: 18,
    malicious24h: 3,
  },
  {
    id: "db-003",
    name: "DB-Node-03",
    hostname: "db-node-03.internal",
    ip: "10.0.0.33",
    status: "offline",
    lastActivity: "1 day ago",
    os: "Ubuntu 22.04 LTS",
    agent: "Log Agent v1.3.2",
    owner: "Data Team",
    location: "DC Rack B1",
    apps: 3,
    logs24h: 0,
    suspicious24h: 0,
    malicious24h: 0,
  },
];

function StatusBadge({ status }: { status: DeviceStatus }) {
  const styles =
    status === "online"
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : "bg-rose-500/15 text-rose-300 ring-rose-500/30";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-1 text-xs ring-1 ${styles}`}
    >
      {status === "online" ? "Online" : "Offline"}
    </span>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl bg-zinc-900/60 ring-1 ring-white/10 p-4">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm text-zinc-400">{label}</label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function isValidIPv4(ip: string) {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((p) => {
    if (!/^\d+$/.test(p)) return false;
    const n = Number(p);
    return n >= 0 && n <= 255;
  });
}

function makeId(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base || `dev-${Math.random().toString(16).slice(2, 8)}`;
}

export default function DashboardPage() {
  const [devices, setDevices] = useState<Device[]>(initialDevices);

  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    hostname: "",
    ip: "",
    status: "online" as DeviceStatus,
    os: "",
    agent: "",
    owner: "",
    location: "",
  });

  const previewId = useMemo(() => makeId(form.name.trim()), [form.name]);

  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const offlineDevices = devices.filter((d) => d.status === "offline").length;

  function openModal() {
    setError("");
    setForm({
      name: "",
      hostname: "",
      ip: "",
      status: "online",
      os: "",
      agent: "",
      owner: "",
      location: "",
    });
    setOpen(true);
    // lock background scroll
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    setOpen(false);
    setError("");
    // unlock background scroll
    document.body.style.overflow = "";
  }

  function addDevice() {
    setError("");
    const name = form.name.trim();
    const hostname = form.hostname.trim();
    const ip = form.ip.trim();

    if (!name) return setError("Please enter a device name.");
    if (!hostname) return setError("Please enter a hostname.");
    if (!ip) return setError("Please enter an IP address.");
    if (!isValidIPv4(ip))
      return setError("Invalid IPv4 format (example: 192.168.1.12).");

    const baseId = makeId(name);
    const finalId = devices.some((d) => d.id === baseId)
      ? `${baseId}-${Math.random().toString(16).slice(2, 6)}`
      : baseId;

    const newDevice: Device = {
      id: finalId,
      name,
      hostname,
      ip,
      status: form.status, // you can auto later when backend exists
      lastActivity: "just now", // auto
      os: form.os.trim() || "—",
      agent: form.agent.trim() || "—",
      owner: form.owner.trim() || "—",
      location: form.location.trim() || "—",
      apps: 0,
      logs24h: 0,
      suspicious24h: 0,
      malicious24h: 0,
    };

    setDevices((prev) => [newDevice, ...prev]);
    closeModal();
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <p className="text-sm text-zinc-400">
              Device overview and system status
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl bg-zinc-900/60 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-900"
              onClick={openModal}
            >
              + Add Device
            </button>

            <Link
              href="/logs"
              className="rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-zinc-200"
            >
              All Logs
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Summary cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Connected Devices"
            value={String(totalDevices)}
            sub="Total monitored hosts"
          />
          <StatCard
            label="Online Devices"
            value={String(onlineDevices)}
            sub="Currently reachable"
          />
          <StatCard
            label="Offline Devices"
            value={String(offlineDevices)}
            sub="No recent activity"
          />
        </section>

        {/* Device list */}
        <section className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-semibold">Device List</h2>
            <p className="text-sm text-zinc-400">
              View applications running on each device
            </p>
          </div>

          <div className="divide-y divide-white/5">
            {devices.map((d) => (
              <div key={d.id} className="px-5 py-4 hover:bg-white/5 transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <p className="font-medium truncate">{d.name}</p>
                      <StatusBadge status={d.status} />
                    </div>
                    <p className="text-sm text-zinc-400 mt-1">
                      {d.ip} • {d.apps} applications • Last activity:{" "}
                      {d.lastActivity}
                    </p>
                  </div>

                  <Link
                    href={`/devices/${d.id}`}
                    className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs text-zinc-500">
          Tip: Use <span className="text-zinc-300">All Logs</span> for global
          search; drill down via a device to view applications and logs.
        </p>
      </main>

      {/* ===== Modal ===== */}
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* overlay */}
          <div className="absolute inset-0 bg-black/70" onClick={closeModal} />

          {/* modal card */}
          <div className="relative w-full max-w-xl rounded-2xl bg-zinc-950 ring-1 ring-white/10 shadow-xl max-h-[85vh] overflow-hidden">
            {/* header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Add Device</h3>
                <p className="text-xs text-zinc-400">
                  Device Details • Metadata & agent info
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-2 py-1 text-zinc-400 hover:text-zinc-200"
              >
                ✕
              </button>
            </div>

            {/* scrollable body */}
            <div className="px-5 py-4 overflow-y-auto max-h-[calc(85vh-120px)] space-y-5">
              {/* Section: Device Details */}
              <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-sm font-medium">Device Details</p>
                  <p className="text-xs text-zinc-400">Basic identification</p>
                </div>

                <div className="p-4 space-y-4">
                  <Field label="Device ID (auto)">
                    <input
                      value={previewId}
                      readOnly
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 text-zinc-300"
                    />
                  </Field>

                  <Field label="Device name">
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="e.g., Lab-PC-07"
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                    />
                  </Field>

                  <Field label="Hostname">
                    <input
                      value={form.hostname}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, hostname: e.target.value }))
                      }
                      placeholder="e.g., lab-pc-07.internal"
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                    />
                  </Field>

                  <Field label="IP Address">
                    <input
                      value={form.ip}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, ip: e.target.value }))
                      }
                      placeholder="e.g., 10.0.0.45"
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Status">
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            status: e.target.value as DeviceStatus,
                          }))
                        }
                        className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                      >
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                      </select>
                    </Field>

                    <Field label="Last Activity (auto)">
                      <input
                        value="just now"
                        readOnly
                        className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 text-zinc-400"
                      />
                    </Field>
                  </div>
                </div>
              </div>

              {/* Section: Metadata & agent info */}
              <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-sm font-medium">Metadata & agent info</p>
                  <p className="text-xs text-zinc-400">
                    Context for investigation
                  </p>
                </div>

                <div className="p-4 space-y-4">
                  <Field label="Operating System">
                    <input
                      value={form.os}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, os: e.target.value }))
                      }
                      placeholder="e.g., Windows 11 Pro / Ubuntu 22.04"
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                    />
                  </Field>

                  <Field label="Agent">
                    <input
                      value={form.agent}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, agent: e.target.value }))
                      }
                      placeholder="e.g., Log Agent v1.3.2"
                      className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Owner">
                      <input
                        value={form.owner}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, owner: e.target.value }))
                        }
                        placeholder="e.g., Security Team"
                        className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                      />
                    </Field>

                    <Field label="Location">
                      <input
                        value={form.location}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, location: e.target.value }))
                        }
                        placeholder="e.g., SOC Room / DC Rack A3"
                        className="w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm ring-1 ring-white/10 focus:outline-none"
                      />
                    </Field>
                  </div>
                </div>
              </div>

              {error ? (
                <p className="text-sm text-rose-300 bg-rose-500/10 ring-1 ring-rose-500/20 rounded-xl px-3 py-2">
                  {error}
                </p>
              ) : null}
            </div>

            {/* footer */}
            <div className="px-5 py-4 border-t border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl bg-zinc-900 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addDevice}
                className="rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-zinc-200"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
