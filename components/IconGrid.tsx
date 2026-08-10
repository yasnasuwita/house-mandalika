import Link from "next/link";

const MODULES = [
  { href: "/keuangan", label: "Keuangan", icon: "💰", gradient: "from-emerald-400 to-teal-500" },
  { href: "/maintenance", label: "Maintenance", icon: "🛠️", gradient: "from-orange-400 to-amber-500" },
  { href: "/agenda", label: "Agenda", icon: "📅", gradient: "from-violet-400 to-indigo-500" },
  { href: "/laporan", label: "Laporan Keuangan", icon: "📊", gradient: "from-sky-400 to-cyan-500" },
  { href: "/links", label: "Link Penting", icon: "🔗", gradient: "from-pink-400 to-rose-500" },
];

export default function IconGrid() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {MODULES.map((m, i) => (
        <Link
          key={m.href}
          href={m.href}
          className={`flex flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br ${m.gradient} px-3 py-5 text-white shadow-sm active:scale-95 transition-transform ${
            i === MODULES.length - 1 ? "col-span-2" : ""
          }`}
        >
          <span className="text-3xl">{m.icon}</span>
          <span className="text-sm font-semibold">{m.label}</span>
        </Link>
      ))}
    </div>
  );
}
