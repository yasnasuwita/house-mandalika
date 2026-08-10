"use client";

import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";

export default function TopBar() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between bg-indigo-600 px-4 py-3 text-white shadow-sm sm:rounded-t-2xl">
      <span className="text-sm font-bold">🏡 Casa de Mandalika</span>
      <form action={logoutAction}>
        <button className="text-xs font-medium text-indigo-100 underline underline-offset-2">
          Keluar
        </button>
      </form>
    </header>
  );
}
