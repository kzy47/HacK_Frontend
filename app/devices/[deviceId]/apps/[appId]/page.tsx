import Link from "next/link"

type LogLevel = "benign" | "suspicious" | "malicious"

type LogItem = {
  id: string
  time: string
  level: LogLevel
  source?: string
  message: string
}

type AppLogBundle = {
  deviceId: string
  deviceName: string
  deviceIp: string
  appId: string
  appName: string
  logs: LogItem[]
}

const MOCK_APP_LOGS: AppLogBundle[] = [
  {
    deviceId: "pc-001",
    deviceName: "Analyst-PC-01",
    deviceIp: "192.168.1.12",
    appId: "ssh",
    appName: "SSH",
    logs: [
      {
        id: "l-ssh-001",
        time: "2026-02-02 18:20:12",
        level: "suspicious",
        source: "45.77.x.x",
        message: "Multiple failed login attempts detected (possible brute-force).",
      },
      {
        id: "l-ssh-002",
        time: "2026-02-02 18:21:40",
        level: "malicious",
        source: "45.77.x.x",
        message: "Login succeeded after many failures; followed by privilege escalation attempt.",
      },
      {
        id: "l-ssh-003",
        time: "2026-02-02 18:22:05",
        level: "benign",
        source: "127.0.0.1",
        message: "SSH session closed normally.",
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
        time: "2026-02-02 18:10:02",
        level: "benign",
        source: "203.0.113.10",
        message: "GET /index.html 200",
      },
      {
        id: "l-ng-002",
        time: "2026-02-02 18:12:33",
        level: "suspicious",
        source: "203.0.113.10",
        message: "High request rate from a single IP (possible scanning).",
      },
      {
        id: "l-ng-003",
        time: "2026-02-02 18:13:10",
        level: "malicious",
        source: "203.0.113.10",
        message: "Attempted path traversal: /../../etc/passwd",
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
        time: "2026-02-02 17:55:10",
        level: "benign",
        source: "10.1.1.20",
        message: "User login success (user=analyst).",
      },
      {
        id: "l-auth-002",
        time: "2026-02-02 18:01:09",
        level: "suspicious",
        source: "10.1.1.20",
        message: "Unusual login time pattern detected (new device fingerprint).",
      },
    ],
  },
]

function LevelBadge({ level }: { level: LogLevel }) {
  const cls =
    level === "benign"
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : level === "suspicious"
      ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
      : "bg-rose-500/15 text-rose-300 ring-rose-500/30"

  const label =
    level === "benign" ? "Benign" : level === "suspicious" ? "Suspicious" : "Malicious"

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs ring-1 ${cls}`}>
      {label}
    </span>
  )
}

function StatCard({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="rounded-2xl bg-zinc-900/60 ring-1 ring-white/10 p-4">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
    </div>
  )
}

export default async function ApplicationLogsPage({
  params,
}: {
  params: Promise<{ deviceId: string; appId: string }>
}) {
  const { deviceId, appId } = await params

  const dId = decodeURIComponent(deviceId).toLowerCase().trim()
  const aId = decodeURIComponent(appId).toLowerCase().trim()

  const bundle = MOCK_APP_LOGS.find(
    (b) => b.deviceId.toLowerCase() === dId && b.appId.toLowerCase() === aId
  )

  if (!bundle) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white px-6 py-10">
        <h1 className="text-xl font-semibold">Application not found</h1>
        <p className="text-sm text-zinc-400 mt-2">
          Device: <span className="text-zinc-200">{deviceId}</span> • App:{" "}
          <span className="text-zinc-200">{appId}</span>
        </p>

        <Link
          href={`/devices/${deviceId}`}
          className="inline-block mt-4 rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm hover:bg-zinc-200"
        >
          Back to Device
        </Link>
      </div>
    )
  }

  const total = bundle.logs.length
  const benign = bundle.logs.filter((l) => l.level === "benign").length
  const suspicious = bundle.logs.filter((l) => l.level === "suspicious").length
  const malicious = bundle.logs.filter((l) => l.level === "malicious").length

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <Link
                href={`/devices/${bundle.deviceId}`}
                className="text-sm text-zinc-400 hover:text-zinc-200"
              >
                ← Device
              </Link>
              <span className="text-zinc-700">/</span>
              <h1 className="text-xl font-semibold truncate">{bundle.appName}</h1>
            </div>

            <p className="text-sm text-zinc-400 mt-1">
              {bundle.deviceName} ({bundle.deviceIp}) • Logs generated by this application
            </p>
          </div>

          <Link
            href="/logs"
            className="rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-zinc-200"
          >
            All Logs
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Summary cards */}
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard label="Total Events" value={total} sub="All levels" />
          <StatCard label="Benign" value={benign} sub="Normal activity" />
          <StatCard label="Suspicious" value={suspicious} sub="Needs review" />
          <StatCard label="Malicious" value={malicious} sub="High priority" />
        </section>

        {/* Logs list */}
        <section className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-semibold">Logs</h2>
            <p className="text-sm text-zinc-400">{bundle.logs.length} events</p>
          </div>

          <div className="divide-y divide-white/5">
            {bundle.logs.map((log) => (
              <div key={log.id} className="px-5 py-4 hover:bg-white/5 transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-400">
                      {log.time}
                      {log.source ? <span className="text-zinc-600"> • {log.source}</span> : null}
                    </p>
                    <p className="mt-1 text-sm">{log.message}</p>
                    <p className="mt-1 text-xs text-zinc-500">Event ID: {log.id}</p>
                  </div>

                  <LevelBadge level={log.level} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs text-zinc-500">
          Next improvement: add filters + search + LLM explanation panel.
        </p>
      </main>
    </div>
  )
}

