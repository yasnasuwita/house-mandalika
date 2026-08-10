"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Ringkasan", icon: "🏠" },
  { href: "/keuangan", label: "Keuangan", icon: "💰" },
  { href: "/maintenance", label: "Maintenance", icon: "🛠️" },
  { href: "/agenda", label: "Agenda", icon: "📅" },
  { href: "/links", label: "Link", icon: "🔗" },
];

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md justify-between px-1">
        {ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                active ? "text-indigo-600" : "text-zinc-500"
              }`}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
