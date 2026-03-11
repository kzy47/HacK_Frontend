"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Monitor,
  Server,
  Database,
  Plus,
  ChevronRight,
  X,
  AlertTriangle,
  Shield,
  Activity,
  Wifi,
  WifiOff,
  FileText,
  Search,
  LayoutGrid,
  List,
} from "lucide-react";

// ============================================================
// TYPES & MOCK DATA
// ============================================================

type DeviceStatus = "online" | "offline";
type DeviceType = "workstation" | "server" | "database";

type Device = {
  id: string;
  name: string;
  type: DeviceType;
  hostname: string;
  ip: string;
  status: DeviceStatus;
  lastActivityDate: Date;
  os: string;
  agent: string;
  owner: string;
  location: string;
  apps: number;
  logs24h: number;
  suspicious24h: number;
  malicious24h: number;
};

const mockDevices: Device[] = [
  {
    id: "pc-001",
    name: "Analyst-PC-01",
    type: "workstation",
    hostname: "analyst-pc-01.local",
    ip: "192.168.1.12",
    status: "online",
    lastActivityDate: new Date(Date.now() - 2 * 60 * 1000),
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
    type: "server",
    hostname: "web-server-02.internal",
    ip: "10.0.0.21",
    status: "online",
    lastActivityDate: new Date(Date.now() - 8 * 60 * 1000),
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
    id: "srv-003",
    name: "API-Gateway-01",
    type: "server",
    hostname: "api-gateway-01.internal",
    ip: "10.0.0.50",
    status: "online",
    lastActivityDate: new Date(Date.now() - 1 * 60 * 1000),
    os: "Ubuntu 22.04 LTS",
    agent: "Log Agent v1.3.2",
    owner: "Platform Team",
    location: "DC Rack A4",
    apps: 2,
    logs24h: 8920,
    suspicious24h: 4,
    malicious24h: 0,
  },
  {
    id: "db-003",
    name: "DB-Node-03",
    type: "database",
    hostname: "db-node-03.internal",
    ip: "10.0.0.33",
    status: "offline",
    lastActivityDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    os: "Ubuntu 22.04 LTS",
    agent: "Log Agent v1.3.2",
    owner: "Data Team",
    location: "DC Rack B1",
    apps: 3,
    logs24h: 0,
    suspicious24h: 0,
    malicious24h: 0,
  },
  {
    id: "pc-004",
    name: "Dev-Laptop-04",
    type: "workstation",
    hostname: "dev-laptop-04.local",
    ip: "192.168.1.45",
    status: "online",
    lastActivityDate: new Date(Date.now() - 15 * 60 * 1000),
    os: "macOS Sonoma",
    agent: "Log Agent v1.3.2",
    owner: "Engineering",
    location: "Building B",
    apps: 8,
    logs24h: 560,
    suspicious24h: 1,
    malicious24h: 0,
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function getDeviceIcon(type: DeviceType) {
  switch (type) {
    case "workstation":
      return Monitor;
    case "server":
      return Server;
    case "database":
      return Database;
    default:
      return Monitor;
  }
}

function getHealthStatus(device: Device): "healthy" | "warning" | "critical" {
  if (device.status === "offline") return "critical";
  if (device.malicious24h > 0) return "critical";
  if (device.suspicious24h > 5) return "warning";
  return "healthy";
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

// -------------------------------------------------------------------------------------------------
// CONSTANTS FOR FAST ANIMATIONS (0.15s to respect the SOC analyst requirement for SPEED)
// -------------------------------------------------------------------------------------------------
const ANIM_DURATION = 0.15;
const STAGGER_DELAY = 0.02;

const fadeInConfig = {
  initial: { opacity: 0, y: 5 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: ANIM_DURATION, ease: "easeOut" as const },
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: STAGGER_DELAY,
    },
  },
};

const staggerItem = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: ANIM_DURATION, ease: "easeOut" as const },
  },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};

// ============================================================
// COMPONENTS
// ============================================================

function StatusIndicator({ status }: { status: DeviceStatus }) {
  return (
    <div className="flex items-center gap-2">
      {status === "online" ? (
        <>
          <span className="pulse-dot" />
          <span className="text-[13px] font-medium text-[var(--accent-success)]">
            Online
          </span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-[var(--accent-danger)]" />
          <span className="text-[13px] font-medium text-[var(--accent-danger)]">
            Offline
          </span>
        </>
      )}
    </div>
  );
}

function HealthBadge({
  health,
}: {
  health: "healthy" | "warning" | "critical";
}) {
  const config = {
    healthy: {
      bg: "var(--accent-success-soft)",
      color: "var(--accent-success)",
      label: "Healthy",
      Icon: Shield,
    },
    warning: {
      bg: "var(--accent-warning-soft)",
      color: "var(--accent-warning)",
      label: "Needs Review",
      Icon: AlertTriangle,
    },
    critical: {
      bg: "var(--accent-danger-soft)",
      color: "var(--accent-danger)",
      label: "Critical",
      Icon: AlertTriangle,
    },
  };

  const { bg, color, label, Icon } = config[health];

  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium"
      style={{ background: bg, color }}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </div>
  );
}

function StatCard({
  label,
  value,
  subtext,
  accent,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  accent?: "success" | "warning" | "danger";
  icon?: React.ElementType;
}) {
  return (
    <motion.div className="stat-card" variants={staggerItem}>
      {accent && <div className={`stat-card-accent ${accent}`} />}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[var(--text-muted)] tracking-wide uppercase">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold text-[var(--text-primary)] tracking-tight">
            {value}
          </p>
          {subtext && (
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              {subtext}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className="p-2.5 rounded-xl"
            style={{
              background: accent
                ? `var(--accent-${accent}-soft)`
                : "var(--bg-muted)",
            }}
          >
            <Icon
              className="w-5 h-5"
              style={{
                color: accent ? `var(--accent-${accent})` : "var(--text-muted)",
              }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function DeviceCard({ device }: { device: Device }) {
  const Icon = getDeviceIcon(device.type);
  const health = getHealthStatus(device);
  const lastSeen = formatDistanceToNow(device.lastActivityDate, {
    addSuffix: true,
  });

  return (
    <motion.div
      variants={staggerItem}
      layout
      className="device-card flex flex-col h-full"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="p-3 rounded-xl"
          style={{
            background:
              device.status === "online"
                ? "var(--accent-success-soft)"
                : "var(--accent-danger-soft)",
          }}
        >
          <Icon
            className="w-6 h-6"
            style={{
              color:
                device.status === "online"
                  ? "var(--accent-success)"
                  : "var(--accent-danger)",
            }}
          />
        </div>
        <HealthBadge health={health} />
      </div>

      <h3 className="text-[16px] font-semibold text-[var(--text-primary)] mb-1">
        {device.name}
      </h3>
      <p className="text-[13px] font-mono text-[var(--text-muted)] mb-4">
        {device.ip}
      </p>

      <div className="flex items-center justify-between text-[13px] mb-4">
        <StatusIndicator status={device.status} />
        <span className="text-[var(--text-muted)]">{lastSeen}</span>
      </div>

      <div className="pt-4 mt-auto border-t border-[var(--border-subtle)]">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-[18px] font-semibold text-[var(--text-primary)]">
              {device.logs24h.toLocaleString()}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] uppercase tracking-wide">
              Logs
            </p>
          </div>
          <div>
            <p
              className="text-[18px] font-semibold"
              style={{
                color:
                  device.suspicious24h > 0
                    ? "var(--accent-warning)"
                    : "var(--text-primary)",
              }}
            >
              {device.suspicious24h}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] uppercase tracking-wide">
              Suspicious
            </p>
          </div>
          <div>
            <p
              className="text-[18px] font-semibold"
              style={{
                color:
                  device.malicious24h > 0
                    ? "var(--accent-danger)"
                    : "var(--text-primary)",
              }}
            >
              {device.malicious24h}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] uppercase tracking-wide">
              Malicious
            </p>
          </div>
        </div>
      </div>

      <Link
        href={`/devices/${device.id}`}
        className="mt-4 btn btn-secondary w-full justify-center"
      >
        View Details
        <ChevronRight className="w-4 h-4" />
      </Link>
    </motion.div>
  );
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
        {label}
      </label>
      {children}
      {hint && (
        <p className="mt-1.5 text-[12px] text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
}

// ============================================================
// MAIN DASHBOARD COMPONENT
// ============================================================

export default function DashboardPage() {
  const [devices, setDevices] = useState<Device[]>(mockDevices);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [form, setForm] = useState({
    name: "",
    type: "workstation" as DeviceType,
    hostname: "",
    ip: "",
    status: "online" as DeviceStatus,
    os: "",
    agent: "",
    owner: "",
    location: "",
  });

  const previewId = useMemo(() => makeId(form.name.trim()), [form.name]);

  // Stats
  const totalDevices = devices.length;
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const offlineDevices = devices.filter((d) => d.status === "offline").length;
  const totalSuspicious = devices.reduce((sum, d) => sum + d.suspicious24h, 0);
  const totalMalicious = devices.reduce((sum, d) => sum + d.malicious24h, 0);

  // Filtered devices
  const filteredDevices = useMemo(() => {
    if (!searchQuery.trim()) return devices;
    const query = searchQuery.toLowerCase();
    return devices.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.ip.includes(query) ||
        d.hostname.toLowerCase().includes(query),
    );
  }, [devices, searchQuery]);

  function openModal() {
    setError("");
    setForm({
      name: "",
      type: "workstation",
      hostname: "",
      ip: "",
      status: "online",
      os: "",
      agent: "",
      owner: "",
      location: "",
    });
    setModalOpen(true);
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    setModalOpen(false);
    setError("");
    document.body.style.overflow = "";
  }

  function addDevice() {
    setError("");
    const name = form.name.trim();
    const hostname = form.hostname.trim();
    const ip = form.ip.trim();

    if (!name) return setError("Device name is required.");
    if (!hostname) return setError("Hostname is required.");
    if (!ip) return setError("IP address is required.");
    if (!isValidIPv4(ip)) return setError("Invalid IP address format.");

    const baseId = makeId(name);
    const finalId = devices.some((d) => d.id === baseId)
      ? `${baseId}-${Math.random().toString(16).slice(2, 6)}`
      : baseId;

    const newDevice: Device = {
      id: finalId,
      name,
      type: form.type,
      hostname,
      ip,
      status: form.status,
      lastActivityDate: new Date(),
      os: form.os.trim() || "Unknown",
      agent: form.agent.trim() || "Log Agent v1.3.2",
      owner: form.owner.trim() || "Unassigned",
      location: form.location.trim() || "Unknown",
      apps: 0,
      logs24h: 0,
      suspicious24h: 0,
      malicious24h: 0,
    };

    setDevices((prev) => [newDevice, ...prev]);
    closeModal();
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              Security Dashboard
            </h1>
            <p className="mt-0.5 text-[13px] sm:text-[14px] text-[var(--text-secondary)]">
              Monitor your infrastructure
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="btn btn-secondary text-[13px] sm:text-[14px]"
              onClick={openModal}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Device</span>
              <span className="sm:hidden">Add</span>
            </button>
            <Link
              href="/logs"
              className="btn btn-primary text-[13px] sm:text-[14px]"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">All Logs</span>
              <span className="sm:hidden">Logs</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Summary Stats */}
        <motion.section
          className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <StatCard
            label="Total"
            value={totalDevices}
            subtext="Devices"
            icon={Monitor}
          />
          <StatCard
            label="Online"
            value={onlineDevices}
            subtext="Active"
            accent="success"
            icon={Wifi}
          />
          <StatCard
            label="Offline"
            value={offlineDevices}
            subtext={offlineDevices === 0 ? "All good" : "Check"}
            accent={offlineDevices > 0 ? "danger" : undefined}
            icon={WifiOff}
          />
          <StatCard
            label="Suspicious"
            value={totalSuspicious}
            subtext="24h"
            accent={totalSuspicious > 10 ? "warning" : undefined}
            icon={AlertTriangle}
          />
          <StatCard
            label="Malicious"
            value={totalMalicious}
            subtext="24h"
            accent={totalMalicious > 0 ? "danger" : undefined}
            icon={Shield}
          />
        </motion.section>

        {/* Device Grid Header */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Devices
              </h2>
              <p className="text-[13px] text-[var(--text-muted)]">
                {filteredDevices.length}{" "}
                {filteredDevices.length === 1 ? "device" : "devices"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] text-[var(--text-muted)] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input !pl-11 py-2 w-full sm:w-56"
                />
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-[var(--bg-muted)] rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "grid"
                      ? "bg-[var(--bg-surface)] shadow-sm text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "list"
                      ? "bg-[var(--bg-surface)] shadow-sm text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Device Grid */}
          {filteredDevices.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-10 h-10 mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
              <h3 className="text-[15px] font-medium text-[var(--text-primary)] mb-1">
                No devices found
              </h3>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Try a different search or{" "}
                <button
                  type="button"
                  onClick={openModal}
                  className="text-[var(--accent-primary)] font-medium"
                >
                  add a device
                </button>
              </p>
            </div>
          ) : viewMode === "grid" ? (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {filteredDevices.map((device) => (
                <DeviceCard key={device.id} device={device} />
              ))}
            </motion.div>
          ) : (
            <motion.div className="card" {...fadeInConfig}>
              <div className="divide-y divide-[var(--border-subtle)]">
                {filteredDevices.map((device) => {
                  const Icon = getDeviceIcon(device.type);
                  const health = getHealthStatus(device);
                  const lastSeen = formatDistanceToNow(
                    device.lastActivityDate,
                    {
                      addSuffix: true,
                    },
                  );

                  return (
                    <div
                      key={device.id}
                      className="px-4 sm:px-6 py-4 hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                          <div
                            className="p-2 sm:p-2.5 rounded-xl shrink-0"
                            style={{
                              background:
                                device.status === "online"
                                  ? "var(--accent-success-soft)"
                                  : "var(--accent-danger-soft)",
                            }}
                          >
                            <Icon
                              className="w-4 h-4 sm:w-5 sm:h-5"
                              style={{
                                color:
                                  device.status === "online"
                                    ? "var(--accent-success)"
                                    : "var(--accent-danger)",
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                              <p className="text-[14px] sm:text-[15px] font-medium text-[var(--text-primary)] truncate">
                                {device.name}
                              </p>
                              <HealthBadge health={health} />
                            </div>
                            <p className="mt-0.5 text-[12px] sm:text-[13px] text-[var(--text-muted)] truncate">
                              <span className="font-mono">{device.ip}</span>
                              <span className="mx-2 hidden sm:inline">·</span>
                              <span className="hidden sm:inline">
                                {lastSeen}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 sm:gap-6">
                          <div className="text-right hidden md:block">
                            <p className="text-[13px] sm:text-[14px] font-medium text-[var(--text-primary)]">
                              {device.logs24h.toLocaleString()} logs
                            </p>
                            <p className="text-[11px] sm:text-[12px] text-[var(--text-muted)]">
                              {device.suspicious24h}s · {device.malicious24h}m
                            </p>
                          </div>
                          <Link
                            href={`/devices/${device.id}`}
                            className="btn btn-secondary text-[12px] sm:text-[13px] py-2 px-3"
                          >
                            <span className="hidden sm:inline">View</span>
                            <ChevronRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </section>
      </main>

      {/* Add Device Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: ANIM_DURATION }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={closeModal}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: ANIM_DURATION, ease: "easeOut" as const }}
              className="relative w-full max-w-lg bg-[var(--bg-surface)] rounded-2xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="shrink-0 px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Add Device
                  </h3>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    Enter device details
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 px-4 sm:px-6 py-4 overflow-y-auto space-y-4">
                {/* Required fields */}
                <div className="space-y-4">
                  <Field label="Device ID" hint="Auto-generated">
                    <input
                      value={previewId || "will-be-generated"}
                      readOnly
                      className="input font-mono text-[var(--text-muted)] bg-[var(--bg-muted)] cursor-default"
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Device Name *">
                      <input
                        value={form.name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="e.g., Lab-PC-07"
                        className="input"
                      />
                    </Field>

                    <Field label="Type">
                      <select
                        value={form.type}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            type: e.target.value as DeviceType,
                          }))
                        }
                        className="select"
                      >
                        <option value="workstation">Workstation</option>
                        <option value="server">Server</option>
                        <option value="database">Database</option>
                      </select>
                    </Field>
                  </div>

                  <Field label="Hostname *">
                    <input
                      value={form.hostname}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, hostname: e.target.value }))
                      }
                      placeholder="e.g., lab-pc-07.internal"
                      className="input font-mono"
                    />
                  </Field>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="IP Address *">
                      <input
                        value={form.ip}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, ip: e.target.value }))
                        }
                        placeholder="e.g., 10.0.0.45"
                        className="input font-mono"
                      />
                    </Field>

                    <Field label="Status">
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            status: e.target.value as DeviceStatus,
                          }))
                        }
                        className="select"
                      >
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                      </select>
                    </Field>
                  </div>
                </div>

                {/* Optional fields */}
                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-4">
                  <p className="text-[13px] font-medium text-[var(--text-muted)]">
                    Optional
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="OS">
                      <input
                        value={form.os}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, os: e.target.value }))
                        }
                        placeholder="e.g., Windows 11"
                        className="input"
                      />
                    </Field>

                    <Field label="Agent">
                      <input
                        value={form.agent}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, agent: e.target.value }))
                        }
                        placeholder="e.g., v1.3.2"
                        className="input font-mono"
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Owner">
                      <input
                        value={form.owner}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, owner: e.target.value }))
                        }
                        placeholder="e.g., Security Team"
                        className="input"
                      />
                    </Field>

                    <Field label="Location">
                      <input
                        value={form.location}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, location: e.target.value }))
                        }
                        placeholder="e.g., SOC Room"
                        className="input"
                      />
                    </Field>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="error-message">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="shrink-0 px-4 sm:px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-muted)] flex items-center justify-end gap-3 rounded-b-2xl">
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addDevice}
                  className="btn btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
