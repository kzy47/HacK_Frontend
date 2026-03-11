"use client";

import Link from "next/link";
import { use } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  FileText,
  Check,
  AlertTriangle,
  AlertCircle,
  Clock,
  Globe,
  Activity,
  Shield,
  Frown,
  Box,
} from "lucide-react";

// ============================================================
// TYPES & MOCK DATA
// ============================================================

type LogLevel = "benign" | "suspicious" | "malicious";

type LogItem = {
  id: string;
  timestamp: Date;
  level: LogLevel;
  source?: string;
  message: string;
};

type AppLogBundle = {
  deviceId: string;
  deviceName: string;
  deviceIp: string;
  appId: string;
  appName: string;
  logs: LogItem[];
};

const mockAppLogs: AppLogBundle[] = [
  {
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    deviceIp: "192.168.1.12",
    appId: "ssh",
    appName: "SSH",
    logs: [
      {
        id: "l-ssh-001",
        timestamp: new Date("2026-03-11T18:20:12"),
        level: "suspicious",
        source: "45.77.102.55",
        message:
          "Multiple failed login attempts (23 in 5 min) from external IP.",
      },
      {
        id: "l-ssh-002",
        timestamp: new Date("2026-03-11T18:21:40"),
        level: "malicious",
        source: "45.77.102.55",
        message:
          "Login succeeded after 47 failures. Privilege escalation via sudo detected.",
      },
      {
        id: "l-ssh-003",
        timestamp: new Date("2026-03-11T18:22:05"),
        level: "benign",
        source: "127.0.0.1",
        message: "SSH session closed normally. Duration: 25s.",
      },
    ],
  },
  {
    deviceId: "srv-002",
    deviceName: "Web-Server-02",
    deviceIp: "10.0.0.21",
    appId: "nginx",
    appName: "Nginx",
    logs: [
      {
        id: "l-ng-001",
        timestamp: new Date("2026-03-11T18:10:02"),
        level: "benign",
        source: "203.0.113.10",
        message: "GET /index.html 200 OK. 45ms response.",
      },
      {
        id: "l-ng-002",
        timestamp: new Date("2026-03-11T18:12:33"),
        level: "suspicious",
        source: "203.0.113.10",
        message:
          "High request rate: 1,240/min from single IP. Possible scanning.",
      },
      {
        id: "l-ng-003",
        timestamp: new Date("2026-03-11T18:13:10"),
        level: "malicious",
        source: "203.0.113.10",
        message: "Path traversal blocked: /../../etc/passwd. IP rate-limited.",
      },
    ],
  },
  {
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    deviceIp: "192.168.1.12",
    appId: "auth",
    appName: "Auth Service",
    logs: [
      {
        id: "l-auth-001",
        timestamp: new Date("2026-03-11T17:55:10"),
        level: "benign",
        source: "10.1.1.20",
        message: "User 'analyst' logged in via SSO. MFA verified.",
      },
      {
        id: "l-auth-002",
        timestamp: new Date("2026-03-11T18:01:09"),
        level: "suspicious",
        source: "10.1.1.20",
        message: "Unusual pattern: new device fingerprint for user 'analyst'.",
      },
    ],
  },
  {
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    deviceIp: "192.168.1.12",
    appId: "chrome",
    appName: "Chrome",
    logs: [
      {
        id: "l-chrome-001",
        timestamp: new Date("2026-03-11T17:30:15"),
        level: "benign",
        message: "Browser session started. 5 extensions loaded.",
      },
      {
        id: "l-chrome-002",
        timestamp: new Date("2026-03-11T17:45:22"),
        level: "suspicious",
        message: "Extension 'Helper Tool' flagged as PUP.",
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

// ============================================================
// COMPONENTS
// ============================================================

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
  subtext,
  accent,
  icon: Icon,
}: {
  label: string;
  value: number;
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

function LogRow({ log }: { log: LogItem }) {
  const formattedTime = format(log.timestamp, "MMM d, HH:mm:ss");

  return (
    <motion.div
      variants={staggerItem}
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
          <div className="w-0.5 flex-1 bg-[var(--border-subtle)] mt-2 min-h-[16px]" />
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
                    <span className="flex items-center gap-1 font-mono text-[var(--text-secondary)]">
                      <Globe className="w-3.5 h-3.5" />
                      {log.source}
                    </span>
                  </>
                )}
              </div>

              {/* Message */}
              <p className="text-[13px] sm:text-[14px] text-[var(--text-primary)] leading-relaxed">
                {log.message}
              </p>

              {/* ID */}
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)] font-mono">
                {log.id}
              </p>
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

export default function ApplicationLogsPage({
  params,
}: {
  params: Promise<{ deviceId: string; appId: string }>;
}) {
  const { deviceId, appId } = use(params);

  const dId = decodeURIComponent(deviceId).toLowerCase().trim();
  const aId = decodeURIComponent(appId).toLowerCase().trim();

  const bundle = mockAppLogs.find(
    (b) => b.deviceId.toLowerCase() === dId && b.appId.toLowerCase() === aId,
  );

  if (!bundle) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[var(--accent-danger-soft)] flex items-center justify-center">
            <Frown className="w-8 h-8 text-[var(--accent-danger)]" />
          </div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
            App Not Found
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] mb-4">
            No logs for this application
          </p>
          <div className="bg-[var(--bg-muted)] rounded-lg p-3 mb-5 text-left text-[13px]">
            <p className="text-[var(--text-muted)] mb-1">
              Device:{" "}
              <span className="font-mono text-[var(--text-primary)]">
                {deviceId}
              </span>
            </p>
            <p className="text-[var(--text-muted)]">
              App:{" "}
              <span className="font-mono text-[var(--text-primary)]">
                {appId}
              </span>
            </p>
          </div>
          <Link href={`/devices/${deviceId}`} className="btn btn-primary">
            <ChevronLeft className="w-4 h-4" />
            Back
          </Link>
        </div>
      </div>
    );
  }

  const total = bundle.logs.length;
  const benign = bundle.logs.filter((l) => l.level === "benign").length;
  const suspicious = bundle.logs.filter((l) => l.level === "suspicious").length;
  const malicious = bundle.logs.filter((l) => l.level === "malicious").length;

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href={`/devices/${bundle.deviceId}`}
                className="flex items-center gap-1 text-[13px] sm:text-[14px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <ChevronLeft className="w-4 h-4" />
                {bundle.deviceName}
              </Link>
              <span className="text-[var(--border-default)]">/</span>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[var(--accent-primary-soft)]">
                  <Box className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                    {bundle.appName}
                  </h1>
                  <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                    <span className="font-mono">{bundle.deviceIp}</span>
                    <span className="mx-2">·</span>
                    Security events
                  </p>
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
            label="Total"
            value={total}
            subtext="Events"
            icon={Activity}
          />
          <StatCard
            label="Benign"
            value={benign}
            subtext="Normal"
            accent="success"
            icon={Check}
          />
          <StatCard
            label="Suspicious"
            value={suspicious}
            subtext="Review"
            accent={suspicious > 0 ? "warning" : undefined}
            icon={AlertTriangle}
          />
          <StatCard
            label="Malicious"
            value={malicious}
            subtext="Priority"
            accent={malicious > 0 ? "danger" : undefined}
            icon={Shield}
          />
        </motion.section>

        {/* Event Log */}
        <section className="card">
          <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                Event Log
              </h2>
              <p className="text-[12px] sm:text-[13px] text-[var(--text-muted)]">
                {bundle.appName} activity
              </p>
            </div>
            <span className="text-[12px] sm:text-[13px] text-[var(--text-muted)] font-mono">
              {bundle.logs.length} events
            </span>
          </div>

          <motion.div
            className="divide-y divide-[var(--border-subtle)]"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {bundle.logs.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <FileText className="w-10 h-10 mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
                <h3 className="text-[15px] font-medium text-[var(--text-primary)] mb-1">
                  No events yet
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Events will appear as detected
                </p>
              </div>
            ) : (
              bundle.logs.map((log) => <LogRow key={log.id} log={log} />)
            )}
          </motion.div>
        </section>
      </main>
    </div>
  );
}
