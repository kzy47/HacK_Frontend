"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Search,
  Filter,
  X,
  Check,
  AlertTriangle,
  AlertCircle,
  Clock,
  Monitor,
  Box,
  RefreshCw,
} from "lucide-react";

// ============================================================
// TYPES & MOCK DATA
// ============================================================

type LogLevel = "benign" | "suspicious" | "malicious";

type LogItem = {
  id: string;
  timestamp: Date;
  level: LogLevel;
  deviceId: string;
  deviceName: string;
  appId: string;
  appName: string;
  source?: string;
  message: string;
};

const mockLogs: LogItem[] = [
  {
    id: "evt-001",
    timestamp: new Date("2026-03-11T18:20:12"),
    level: "suspicious",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "ssh",
    appName: "SSH",
    source: "45.77.102.55",
    message: "Multiple failed SSH login attempts detected from external IP.",
  },
  {
    id: "evt-002",
    timestamp: new Date("2026-03-11T18:21:40"),
    level: "malicious",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "ssh",
    appName: "SSH",
    source: "45.77.102.55",
    message:
      "Successful login after 47 failed attempts followed by privilege escalation.",
  },
  {
    id: "evt-003",
    timestamp: new Date("2026-03-11T18:12:33"),
    level: "suspicious",
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    appId: "nginx",
    appName: "Nginx",
    source: "203.0.113.10",
    message:
      "High request rate (1,240 req/min) from single IP. Possible scanning.",
  },
  {
    id: "evt-004",
    timestamp: new Date("2026-03-11T18:13:10"),
    level: "malicious",
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    appId: "nginx",
    appName: "Nginx",
    source: "203.0.113.10",
    message: "Path traversal attack blocked: /../../etc/passwd",
  },
  {
    id: "evt-005",
    timestamp: new Date("2026-03-11T17:55:10"),
    level: "benign",
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    appId: "auth",
    appName: "Auth Service",
    source: "10.1.1.20",
    message: "User 'analyst' logged in via SSO. Session established.",
  },
  {
    id: "evt-006",
    timestamp: new Date("2026-03-11T17:45:22"),
    level: "benign",
    deviceId: "srv-003",
    deviceName: "API-Gateway-01",
    appId: "api",
    appName: "API Service",
    source: "10.0.0.15",
    message: "Health check passed. All endpoints responding.",
  },
  {
    id: "evt-007",
    timestamp: new Date("2026-03-11T17:30:05"),
    level: "suspicious",
    deviceId: "pc-004",
    deviceName: "Dev-Laptop-04",
    appId: "chrome",
    appName: "Chrome",
    source: "unknown",
    message: "Browser extension flagged as potentially unwanted software.",
  },
  {
    id: "evt-008",
    timestamp: new Date("2026-03-11T16:58:33"),
    level: "benign",
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    appId: "docker",
    appName: "Docker",
    message: "Container 'web-app-v2.3.1' deployed successfully.",
  },
];

// ============================================================
// COMPONENTS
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

function LevelBadge({ level }: { level: LogLevel }) {
  const config = {
    benign: {
      bg: "var(--accent-success-soft)",
      color: "var(--accent-success)",
      label: "Benign",
      Icon: Check,
    },
    suspicious: {
      bg: "var(--accent-warning-soft)",
      color: "var(--accent-warning)",
      label: "Suspicious",
      Icon: AlertTriangle,
    },
    malicious: {
      bg: "var(--accent-danger-soft)",
      color: "var(--accent-danger)",
      label: "Malicious",
      Icon: AlertCircle,
    },
  };

  const { bg, color, label, Icon } = config[level];

  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium shrink-0"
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
  accent,
  icon: Icon,
}: {
  label: string;
  value: number;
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

function Chip({ text, onRemove }: { text: string; onRemove: () => void }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.1 }}
      className="chip"
    >
      <span className="text-[var(--text-primary)]">{text}</span>
      <button
        type="button"
        onClick={onRemove}
        className="chip-remove"
        aria-label={`Remove ${text}`}
      >
        <X className="w-3 h-3" />
      </button>
    </motion.span>
  );
}

function LogRow({ log }: { log: LogItem }) {
  const formattedTime = format(log.timestamp, "MMM d, HH:mm:ss");

  return (
    <motion.div
      variants={staggerItem}
      layout="position"
      className="px-4 sm:px-6 py-4 hover:bg-[var(--bg-hover)] transition-colors"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Timeline dot */}
        <div className="flex flex-col items-center shrink-0 pt-1">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{
              background:
                log.level === "malicious"
                  ? "var(--accent-danger)"
                  : log.level === "suspicious"
                    ? "var(--accent-warning)"
                    : "var(--accent-success)",
            }}
          />
          <div className="w-0.5 flex-1 bg-[var(--border-subtle)] mt-2 min-h-[20px]" />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              {/* Time + Source */}
              <div className="flex items-center gap-2 sm:gap-3 text-[12px] sm:text-[13px] text-[var(--text-muted)] mb-1.5 flex-wrap">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formattedTime}
                </span>
                {log.source && (
                  <>
                    <span className="text-[var(--border-default)]">·</span>
                    <span className="font-mono text-[var(--text-secondary)]">
                      {log.source}
                    </span>
                  </>
                )}
              </div>

              {/* Message */}
              <p className="text-[13px] sm:text-[14px] text-[var(--text-primary)] leading-relaxed">
                {log.message}
              </p>

              {/* Links */}
              <div className="mt-2 flex items-center gap-3 sm:gap-4 text-[12px] sm:text-[13px] flex-wrap">
                <Link
                  href={`/devices/${log.deviceId}`}
                  className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  {log.deviceName}
                </Link>
                <Link
                  href={`/devices/${log.deviceId}/apps/${log.appId}`}
                  className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                >
                  <Box className="w-3.5 h-3.5" />
                  {log.appName}
                </Link>
                <span className="font-mono text-[var(--text-muted)] text-[11px]">
                  {log.id}
                </span>
              </div>
            </div>

            <LevelBadge level={log.level} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function AllLogsPage() {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [search, setSearch] = useState("");

  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [selectedApps, setSelectedApps] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<LogLevel[]>([]);

  const [devicePick, setDevicePick] = useState("");
  const [appPick, setAppPick] = useState("");
  const [levelPick, setLevelPick] = useState<LogLevel | "">("");

  const deviceOptions = useMemo(
    () => Array.from(new Set(mockLogs.map((l) => l.deviceName))).sort(),
    [],
  );

  const appOptions = useMemo(
    () => Array.from(new Set(mockLogs.map((l) => l.appName))).sort(),
    [],
  );

  const filteredLogs = useMemo(() => {
    let logs = [...mockLogs];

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

    if (selectedDevices.length > 0) {
      logs = logs.filter((l) => selectedDevices.includes(l.deviceName));
    }
    if (selectedApps.length > 0) {
      logs = logs.filter((l) => selectedApps.includes(l.appName));
    }
    if (selectedLevels.length > 0) {
      logs = logs.filter((l) => selectedLevels.includes(l.level));
    }

    logs.sort((a, b) =>
      sortOrder === "newest"
        ? b.timestamp.getTime() - a.timestamp.getTime()
        : a.timestamp.getTime() - b.timestamp.getTime(),
    );

    return logs;
  }, [search, selectedDevices, selectedApps, selectedLevels, sortOrder]);

  const total = mockLogs.length;
  const benign = mockLogs.filter((l) => l.level === "benign").length;
  const suspicious = mockLogs.filter((l) => l.level === "suspicious").length;
  const malicious = mockLogs.filter((l) => l.level === "malicious").length;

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
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              Security Events
            </h1>
            <p className="mt-0.5 text-[13px] sm:text-[14px] text-[var(--text-secondary)]">
              Real-time activity feed
            </p>
          </div>

          <Link href="/" className="btn btn-primary text-[13px] sm:text-[14px]">
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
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
          <StatCard label="Total" value={total} icon={RefreshCw} />
          <StatCard
            label="Benign"
            value={benign}
            accent="success"
            icon={Check}
          />
          <StatCard
            label="Suspicious"
            value={suspicious}
            accent="warning"
            icon={AlertTriangle}
          />
          <StatCard
            label="Malicious"
            value={malicious}
            accent="danger"
            icon={AlertCircle}
          />
        </motion.section>

        {/* Filters */}
        <section className="card p-4 sm:p-5 space-y-4">
          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[16px] h-[16px] text-[var(--text-muted)] pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search logs..."
                className="input !pl-11 py-2 bg-[var(--bg-surface)] w-full"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Filter className="w-4 h-4 text-[var(--text-muted)]" />
              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "newest" | "oldest")
                }
                className="select w-auto min-w-[120px] py-2.5"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>

          {/* Filter dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex gap-2">
              <select
                value={devicePick}
                onChange={(e) => setDevicePick(e.target.value)}
                className="select flex-1 py-2.5"
              >
                <option value="">Device...</option>
                {deviceOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => addDevice(devicePick)}
                className="btn btn-secondary px-3 py-2.5"
                disabled={!devicePick}
              >
                Add
              </button>
            </div>

            <div className="flex gap-2">
              <select
                value={appPick}
                onChange={(e) => setAppPick(e.target.value)}
                className="select flex-1 py-2.5"
              >
                <option value="">App...</option>
                {appOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => addApp(appPick)}
                className="btn btn-secondary px-3 py-2.5"
                disabled={!appPick}
              >
                Add
              </button>
            </div>

            <div className="flex gap-2">
              <select
                value={levelPick}
                onChange={(e) => setLevelPick(e.target.value as LogLevel | "")}
                className="select flex-1 py-2.5"
              >
                <option value="">Severity...</option>
                <option value="benign">Benign</option>
                <option value="suspicious">Suspicious</option>
                <option value="malicious">Malicious</option>
              </select>
              <button
                type="button"
                onClick={() => addLevel(levelPick)}
                className="btn btn-secondary px-3 py-2.5"
                disabled={!levelPick}
              >
                Add
              </button>
            </div>
          </div>

          {/* Active chips */}
          <AnimatePresence>
            {(activeFilterCount > 0 || search.trim()) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap items-center gap-2 pt-2 overflow-hidden"
              >
                {selectedDevices.map((d) => (
                  <Chip
                    key={`dev-${d}`}
                    text={d}
                    onRemove={() =>
                      setSelectedDevices((prev) => prev.filter((x) => x !== d))
                    }
                  />
                ))}
                {selectedApps.map((a) => (
                  <Chip
                    key={`app-${a}`}
                    text={a}
                    onRemove={() =>
                      setSelectedApps((prev) => prev.filter((x) => x !== a))
                    }
                  />
                ))}
                {selectedLevels.map((l) => (
                  <Chip
                    key={`lvl-${l}`}
                    text={l}
                    onRemove={() =>
                      setSelectedLevels((prev) => prev.filter((x) => x !== l))
                    }
                  />
                ))}
                {search.trim() && (
                  <Chip
                    text={`Search: "${search.trim()}"`}
                    onRemove={() => setSearch("")}
                  />
                )}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-auto text-[13px] text-[var(--accent-danger)] flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Event List */}
        <section className="card">
          <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                Event Timeline
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                Chronological feed
              </p>
            </div>
            <span className="text-[12px] sm:text-[13px] text-[var(--text-muted)] font-mono">
              {filteredLogs.length}/{mockLogs.length}
            </span>
          </div>

          <motion.div
            className="divide-y divide-[var(--border-subtle)]"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {filteredLogs.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Search className="w-10 h-10 mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
                <h3 className="text-[15px] font-medium text-[var(--text-primary)] mb-1">
                  No events match
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] mb-3">
                  Adjust your filters
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="btn btn-secondary"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredLogs.map((log) => (
                  <LogRow key={log.id} log={log} />
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </section>
      </main>
    </div>
  );
}
