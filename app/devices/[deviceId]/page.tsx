"use client";

import Link from "next/link";
import { use } from "react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Monitor,
  Server,
  Database,
  Wifi,
  WifiOff,
  Shield,
  AlertTriangle,
  RefreshCw,
  CheckCircle,
  Zap,
  Globe,
  User,
  MapPin,
  Cpu,
  HardDrive,
  Clock,
  Box,
  Activity,
  Frown,
} from "lucide-react";

// ============================================================
// TYPES & MOCK DATA
// ============================================================

type DeviceStatus = "online" | "offline";
type DeviceType = "workstation" | "server" | "database";

type AppInfo = {
  id: string;
  name: string;
  logs24h: number;
  suspicious24h: number;
  malicious24h: number;
};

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
  uptime: string;
  owner: string;
  location: string;
  apps: AppInfo[];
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
    uptime: "3 days 4 hours",
    owner: "Security Team",
    location: "SOC Room",
    apps: [
      {
        id: "auth",
        name: "Auth Service",
        logs24h: 420,
        suspicious24h: 2,
        malicious24h: 0,
      },
      {
        id: "ssh",
        name: "SSH",
        logs24h: 160,
        suspicious24h: 3,
        malicious24h: 1,
      },
      {
        id: "chrome",
        name: "Chrome",
        logs24h: 220,
        suspicious24h: 1,
        malicious24h: 0,
      },
    ],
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
    uptime: "12 days 9 hours",
    owner: "Platform Team",
    location: "DC Rack A3",
    apps: [
      {
        id: "nginx",
        name: "Nginx",
        logs24h: 1240,
        suspicious24h: 8,
        malicious24h: 2,
      },
      {
        id: "docker",
        name: "Docker",
        logs24h: 300,
        suspicious24h: 1,
        malicious24h: 0,
      },
      {
        id: "system",
        name: "System",
        logs24h: 560,
        suspicious24h: 2,
        malicious24h: 1,
      },
    ],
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
    uptime: "28 days 2 hours",
    owner: "Platform Team",
    location: "DC Rack A4",
    apps: [
      {
        id: "api",
        name: "API Service",
        logs24h: 8920,
        suspicious24h: 4,
        malicious24h: 0,
      },
      {
        id: "redis",
        name: "Redis",
        logs24h: 1200,
        suspicious24h: 0,
        malicious24h: 0,
      },
    ],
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
    uptime: "—",
    owner: "Data Team",
    location: "DC Rack B1",
    apps: [
      {
        id: "postgres",
        name: "PostgreSQL",
        logs24h: 0,
        suspicious24h: 0,
        malicious24h: 0,
      },
      {
        id: "system",
        name: "System",
        logs24h: 0,
        suspicious24h: 0,
        malicious24h: 0,
      },
    ],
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
    uptime: "5 days 12 hours",
    owner: "Engineering",
    location: "Building B",
    apps: [
      {
        id: "vscode",
        name: "VS Code",
        logs24h: 340,
        suspicious24h: 0,
        malicious24h: 0,
      },
      {
        id: "chrome",
        name: "Chrome",
        logs24h: 220,
        suspicious24h: 1,
        malicious24h: 0,
      },
    ],
  },
];

// ============================================================
// HELPERS & ANIMATIONS
// ============================================================

const ANIM_DURATION = 0.15;
const STAGGER_DELAY = 0.02;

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
};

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

// ============================================================
// COMPONENTS
// ============================================================

function StatusBadge({ status }: { status: DeviceStatus }) {
  return (
    <div className="flex items-center gap-2">
      {status === "online" ? (
        <>
          <span className="pulse-dot" />
          <span className="text-[14px] font-medium text-[var(--accent-success)]">
            Online
          </span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-[var(--accent-danger)]" />
          <span className="text-[14px] font-medium text-[var(--accent-danger)]">
            Offline
          </span>
        </>
      )}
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

function DetailRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 gap-4">
      <div className="flex items-center gap-3 text-[var(--text-muted)]">
        <Icon className="w-4 h-4" />
        <span className="text-[13px] sm:text-[14px]">{label}</span>
      </div>
      <span
        className={`text-[13px] sm:text-[14px] text-[var(--text-primary)] text-right ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function AppCard({ app, deviceId }: { app: AppInfo; deviceId: string }) {
  const hasIssues = app.malicious24h > 0 || app.suspicious24h > 0;

  return (
    <motion.div
      variants={staggerItem}
      className="p-4 sm:p-5 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-hover)] transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{
              background: hasIssues
                ? "var(--accent-warning-soft)"
                : "var(--accent-success-soft)",
            }}
          >
            <Box
              className="w-4 h-4"
              style={{
                color: hasIssues
                  ? "var(--accent-warning)"
                  : "var(--accent-success)",
              }}
            />
          </div>
          <div>
            <h4 className="text-[14px] sm:text-[15px] font-medium text-[var(--text-primary)]">
              {app.name}
            </h4>
            <p className="text-[11px] sm:text-[12px] text-[var(--text-muted)]">
              {app.logs24h.toLocaleString()} events
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3">
        <div className="text-center p-2 rounded-lg bg-[var(--bg-muted)]">
          <p
            className="text-[15px] sm:text-[16px] font-semibold"
            style={{
              color:
                app.suspicious24h > 0
                  ? "var(--accent-warning)"
                  : "var(--text-primary)",
            }}
          >
            {app.suspicious24h}
          </p>
          <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] uppercase">
            Suspicious
          </p>
        </div>
        <div className="text-center p-2 rounded-lg bg-[var(--bg-muted)]">
          <p
            className="text-[15px] sm:text-[16px] font-semibold"
            style={{
              color:
                app.malicious24h > 0
                  ? "var(--accent-danger)"
                  : "var(--text-primary)",
            }}
          >
            {app.malicious24h}
          </p>
          <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] uppercase">
            Malicious
          </p>
        </div>
      </div>

      <Link
        href={`/devices/${deviceId}/apps/${app.id}`}
        className="btn btn-secondary w-full justify-center text-[12px] sm:text-[13px]"
      >
        View Logs
        <ChevronRight className="w-4 h-4" />
      </Link>
    </motion.div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function DevicePage({
  params,
}: {
  params: Promise<{ deviceId: string }>;
}) {
  const { deviceId } = use(params);
  const normalizedId = decodeURIComponent(deviceId).toLowerCase().trim();

  const device = mockDevices.find((d) => d.id.toLowerCase() === normalizedId);

  if (!device) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[var(--accent-danger-soft)] flex items-center justify-center">
            <Frown className="w-8 h-8 text-[var(--accent-danger)]" />
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
            Device Not Found
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] mb-2">
            No device with ID:
          </p>
          <p className="font-mono text-[13px] text-[var(--text-muted)] bg-[var(--bg-muted)] px-3 py-2 rounded-lg mb-5">
            {deviceId}
          </p>
          <Link href="/" className="btn btn-primary">
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const DeviceIcon = getDeviceIcon(device.type);
  const lastSeen = formatDistanceToNow(device.lastActivityDate, {
    addSuffix: true,
  });

  const totalApps = device.apps.length;
  const totalLogs = device.apps.reduce((s, a) => s + a.logs24h, 0);
  const totalSuspicious = device.apps.reduce((s, a) => s + a.suspicious24h, 0);
  const totalMalicious = device.apps.reduce((s, a) => s + a.malicious24h, 0);

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href="/"
                className="flex items-center gap-1 text-[13px] sm:text-[14px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <span className="text-[var(--border-default)] hidden sm:inline">
                /
              </span>
              <div className="flex items-center gap-3">
                <div
                  className="p-2 rounded-xl"
                  style={{
                    background:
                      device.status === "online"
                        ? "var(--accent-success-soft)"
                        : "var(--accent-danger-soft)",
                  }}
                >
                  <DeviceIcon
                    className="w-5 h-5"
                    style={{
                      color:
                        device.status === "online"
                          ? "var(--accent-success)"
                          : "var(--accent-danger)",
                    }}
                  />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                    {device.name}
                  </h1>
                  <div className="flex items-center gap-2 sm:gap-3 mt-0.5">
                    <span className="font-mono text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                      {device.ip}
                    </span>
                    <span className="text-[var(--border-default)]">·</span>
                    <StatusBadge status={device.status} />
                  </div>
                </div>
              </div>
            </div>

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
        {/* Stats */}
        <motion.section
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          <StatCard
            label="Apps"
            value={totalApps}
            subtext="Monitored"
            icon={Box}
          />
          <StatCard
            label="Logs"
            value={totalLogs.toLocaleString()}
            subtext="24h"
            icon={Activity}
          />
          <StatCard
            label="Suspicious"
            value={totalSuspicious}
            subtext="Review"
            accent={totalSuspicious > 0 ? "warning" : undefined}
            icon={AlertTriangle}
          />
          <StatCard
            label="Malicious"
            value={totalMalicious}
            subtext="Priority"
            accent={totalMalicious > 0 ? "danger" : undefined}
            icon={Shield}
          />
        </motion.section>

        {/* Details + Actions */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: ANIM_DURATION,
            delay: 0.1,
            ease: "easeOut" as const,
          }}
        >
          {/* Device Details */}
          <section className="lg:col-span-2 card">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                Device Details
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                Configuration info
              </p>
            </div>

            <div className="px-4 sm:px-6 py-2 divide-y divide-[var(--border-subtle)]">
              <DetailRow
                icon={HardDrive}
                label="Device ID"
                value={device.id}
                mono
              />
              <DetailRow
                icon={Globe}
                label="Hostname"
                value={device.hostname}
                mono
              />
              <DetailRow
                icon={Wifi}
                label="IP Address"
                value={device.ip}
                mono
              />
              <DetailRow
                icon={device.status === "online" ? CheckCircle : WifiOff}
                label="Status"
                value={device.status === "online" ? "Online" : "Offline"}
              />
              <DetailRow icon={Clock} label="Last Activity" value={lastSeen} />
              <DetailRow icon={Cpu} label="OS" value={device.os} />
              <DetailRow icon={Zap} label="Agent" value={device.agent} mono />
              <DetailRow
                icon={RefreshCw}
                label="Uptime"
                value={device.uptime}
              />
              <DetailRow icon={User} label="Owner" value={device.owner} />
              <DetailRow
                icon={MapPin}
                label="Location"
                value={device.location}
              />
            </div>
          </section>

          {/* Quick Actions */}
          <section className="card h-fit">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                Actions
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                Quick operations
              </p>
            </div>

            <div className="p-4 sm:p-5 space-y-3">
              <button
                className="btn btn-secondary w-full justify-center cursor-not-allowed opacity-50"
                disabled
              >
                <RefreshCw className="w-4 h-4" />
                Refresh Device
              </button>

              <button
                className="btn btn-secondary w-full justify-center cursor-not-allowed opacity-50"
                disabled
              >
                <CheckCircle className="w-4 h-4" />
                Check Status
              </button>

              <button
                className="btn btn-primary w-full justify-center cursor-not-allowed opacity-50"
                disabled
              >
                <Shield className="w-4 h-4" />
                Run Mitigation
              </button>

              <p className="pt-2 text-[11px] sm:text-[12px] text-[var(--text-muted)] text-center">
                Backend integration pending
              </p>
            </div>
          </section>
        </motion.div>

        {/* Applications */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                Applications
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                Click to view logs
              </p>
            </div>
            <span className="text-[12px] sm:text-[13px] text-[var(--text-muted)] font-mono">
              {device.apps.length} apps
            </span>
          </div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {device.apps.map((app) => (
              <AppCard key={app.id} app={app} deviceId={device.id} />
            ))}
          </motion.div>
        </section>
      </main>
    </div>
  );
}
