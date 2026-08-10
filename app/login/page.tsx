import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, isValidPin } from "@/lib/auth";

async function login(formData: FormData) {
  "use server";
  const pin = String(formData.get("pin") ?? "").trim();
  const next = String(formData.get("next") ?? "/");

  if (!isValidPin(pin)) {
    redirect(`/login?error=1&next=${encodeURIComponent(next)}`);
  }

  cookies().set(AUTH_COOKIE, pin, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });

  redirect(next && next.startsWith("/") ? next : "/");
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const next = searchParams.next ?? "/";
  const error = searchParams.error === "1";

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 text-center">
      <div>
        <div className="text-5xl">🏡</div>
        <h1 className="mt-3 text-2xl font-bold">Casa de Mandalika</h1>
        <p className="mt-1 text-sm text-zinc-500">Masukkan PIN bersama untuk masuk</p>
      </div>

      <form action={login} className="w-full max-w-xs space-y-3">
        <input type="hidden" name="next" value={next} />
        <input
          type="password"
          inputMode="numeric"
          name="pin"
          placeholder="PIN"
          autoFocus
          required
          className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-center text-lg tracking-widest shadow-sm focus:border-indigo-500 focus:outline-none"
        />
        {error && (
          <p className="text-sm font-medium text-red-600">PIN salah, coba lagi.</p>
        )}
        <button
          type="submit"
          className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm active:bg-indigo-700"
        >
          Masuk
        </button>
      </form>
    </div>
  );
}
