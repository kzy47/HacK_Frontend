import Link from "next/link"

type DeviceStatus = "online" | "offline"
type AppInfo = {
  id: string
  name: string
  logs24h: number
  suspicious24h: number
  malicious24h: number
}

type Device = {
  id: string
  name: string
  hostname: string
  ip: string
  status: DeviceStatus
  lastActivity: string
  os: string
  agent: string
  uptime: string
  owner: string
  location: string
  apps: AppInfo[]
}

// Sample device data
const DEVICES: Device[] = [
  {
    id: "pc-001",
    name: "Analyst-PC-01",
    hostname: "analyst-pc-01.local",
    ip: "192.168.1.12",
    status: "online",
    lastActivity: "2 min ago",
    os: "Windows 11 Pro",
    agent: "Log Agent v1.3.2",
    uptime: "3 days 4 hours",
    owner: "Security Team",
    location: "SOC Room",
    apps: [
      { id: "auth", name: "Auth Service", logs24h: 420, suspicious24h: 2, malicious24h: 0 },
      { id: "ssh", name: "SSH", logs24h: 160, suspicious24h: 3, malicious24h: 1 },
      { id: "chrome", name: "Chrome", logs24h: 220, suspicious24h: 1, malicious24h: 0 },
    ],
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
    uptime: "12 days 9 hours",
    owner: "Platform Team",
    location: "DC Rack A3",
    apps: [
      { id: "nginx", name: "Nginx", logs24h: 1240, suspicious24h: 8, malicious24h: 2 },
      { id: "docker", name: "Docker", logs24h: 300, suspicious24h: 1, malicious24h: 0 },
      { id: "system", name: "System", logs24h: 560, suspicious24h: 2, malicious24h: 1 },
    ],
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
    uptime: "—",
    owner: "Data Team",
    location: "DC Rack B1",
    apps: [
      { id: "postgres", name: "PostgreSQL", logs24h: 0, suspicious24h: 0, malicious24h: 0 },
      { id: "system", name: "System", logs24h: 0, suspicious24h: 0, malicious24h: 0 },
    ],
  },
]

function StatusBadge({ status }: { status: DeviceStatus }) {
  const cls =
    status === "online"
      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
      : "bg-rose-500/15 text-rose-300 ring-rose-500/30"

  return (
    <span className={`rounded-full px-2 py-1 text-xs ring-1 ${cls}`}>
      {status === "online" ? "Online" : "Offline"}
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

function DetailRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between py-2 gap-4">
      <span className="text-sm text-zinc-400">{k}</span>
      <span className="text-sm text-white text-right break-all">{v}</span>
    </div>
  )
}

export default async function DevicePage({
  params,
}: {
  params: Promise<{ deviceId: string }>
}) {
  const { deviceId } = await params
  const normalizedId = decodeURIComponent(deviceId).toLowerCase().trim()

  const device = DEVICES.find((d) => d.id.toLowerCase() === normalizedId)

  if (!device) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white px-6 py-10">
        <h1 className="text-xl font-semibold">Device not found</h1>
        <p className="text-sm text-zinc-400 mt-2">
          Device ID: <span className="text-zinc-200">{deviceId}</span>
        </p>
        <p className="text-xs text-zinc-500 mt-2">
          Available: {DEVICES.map((d) => d.id).join(", ")}
        </p>
        <Link
          href="/"
          className="inline-block mt-4 rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm hover:bg-zinc-200"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const totalApps = device.apps.length
  const totalLogs = device.apps.reduce((s, a) => s + a.logs24h, 0)
  const suspicious = device.apps.reduce((s, a) => s + a.suspicious24h, 0)
  const malicious = device.apps.reduce((s, a) => s + a.malicious24h, 0)

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-200">
                ← Dashboard
              </Link>
              <span className="text-zinc-700">/</span>
              <h1 className="text-xl font-semibold truncate">{device.name}</h1>
              <StatusBadge status={device.status} />
            </div>

            <p className="text-sm text-zinc-400 mt-1">
              {device.ip} • Last activity: {device.lastActivity}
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
        {/* Summary */}
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard label="Applications" value={totalApps} sub="Detected apps" />
          <StatCard label="Logs (24h)" value={totalLogs} sub="All apps combined" />
          <StatCard label="Suspicious (24h)" value={suspicious} sub="Needs review" />
          <StatCard label="Malicious (24h)" value={malicious} sub="High priority" />
        </section>

        {/* Details + Actions (no onClick, only Links) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Device details */}
          <div className="lg:col-span-2 rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-semibold">Device Details</h2>
              <p className="text-sm text-zinc-400">Metadata & agent info</p>
            </div>

            <div className="px-5 py-4 divide-y divide-white/10">
              <DetailRow k="Device ID" v={device.id} />
              <DetailRow k="Hostname" v={device.hostname} />
              <DetailRow k="IP Address" v={device.ip} />
              <DetailRow k="Status" v={device.status === "online" ? "Online" : "Offline"} />
              <DetailRow k="Last Activity" v={device.lastActivity} />
              <DetailRow k="Operating System" v={device.os} />
              <DetailRow k="Agent" v={device.agent} />
              <DetailRow k="Uptime" v={device.uptime} />
              <DetailRow k="Owner" v={device.owner} />
              <DetailRow k="Location" v={device.location} />
            </div>
          </div>


         {/* Ai suggestion Dont forget to fix this later *****/}
          {/* Quick actions */}
          <div className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10">
              <h2 className="font-semibold">Quick Actions</h2>
              <p className="text-sm text-zinc-400 mt-1">Prototype controls</p>
            </div>

            <div className="px-5 py-4 space-y-3">
              <Link
                href="#"
                className="block text-center rounded-xl bg-zinc-900 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Refresh Device (UI)
              </Link>

              <Link
                href="#"
                className="block text-center rounded-xl bg-zinc-900 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
              >
                Re-check Agent (UI)
              </Link>

              <Link
                href="#"
                className="block text-center rounded-xl bg-white text-zinc-950 px-4 py-2 text-sm font-medium hover:bg-zinc-200"
              >
                Run Mitigation (UI)
              </Link>

              <p className="text-xs text-zinc-500">
                These actions are placeholders until backend integration.
              </p>
            </div>
          </div>
        </section>

        {/* Applications */}
        <section className="rounded-2xl bg-zinc-900/40 ring-1 ring-white/10 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-semibold">Applications</h2>
            <p className="text-sm text-zinc-400">Select an application to view logs</p>
          </div>

          <div className="divide-y divide-white/5">
            {device.apps.map((app) => (
              <div key={app.id} className="px-5 py-4 hover:bg-white/5 transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{app.name}</p>
                    <p className="text-sm text-zinc-400 mt-1">
                      Logs (24h): {app.logs24h} • Suspicious: {app.suspicious24h} • Malicious: {app.malicious24h}
                    </p>
                  </div>

                  <Link
                    href={`/devices/${device.id}/apps/${app.id}`}
                    className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-zinc-800"
                  >
                    View Logs
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs text-zinc-500">
          Tip: Use <span className="text-zinc-300">All Logs</span> for global monitoring, or view logs per application for investigation.
        </p>
      </main>
    </div>
  )
}
