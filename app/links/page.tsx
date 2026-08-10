import { listLinks } from "@/lib/db";
import { LINK_CATEGORIES } from "@/lib/categories";
import { createLinkAction, updateLinkAction, deleteLinkAction } from "@/app/actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

export const dynamic = "force-dynamic";

export default async function LinksPage() {
  const links = await listLinks();
  const byCategory: Record<string, typeof links> = {};
  for (const c of LINK_CATEGORIES) byCategory[c] = [];
  for (const l of links) (byCategory[l.category] ??= []).push(l);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-bold">🔗 Link / Info Penting</h1>
        <p className="text-xs text-zinc-500">Tautan &amp; informasi penting keluarga</p>
      </header>

      <details key={`add-link-${links.length}`} className="group rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-indigo-600">
          + Tambah Tautan
        </summary>
        <form action={createLinkAction} className="space-y-3 border-t border-zinc-100 p-4">
          <Field label="Judul">
            <input type="text" name="title" required className="input" placeholder="Contoh: Sertifikat Rumah" />
          </Field>
          <Field label="URL">
            <input type="url" name="url" required className="input" placeholder="https://..." />
          </Field>
          <Field label="Kategori">
            <select name="category" required defaultValue={LINK_CATEGORIES[0]} className="input">
              {LINK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Catatan (opsional)">
            <input type="text" name="note" className="input" />
          </Field>
          <button type="submit" className="btn-primary w-full">Simpan Tautan</button>
        </form>
      </details>

      {LINK_CATEGORIES.map((category) => {
        const items = byCategory[category];
        if (items.length === 0) return null;
        return (
          <section key={category} className="space-y-2">
            <h2 className="text-sm font-bold">{category}</h2>
            <ul className="space-y-2">
              {items.map((l) => (
                <li key={l.id} className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                  <details>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5">
                      <span className="flex-1 min-w-0">
                        <span className="block truncate text-sm font-semibold">{l.title}</span>
                        <span className="block truncate text-xs text-zinc-500">{l.note || l.url}</span>
                      </span>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-600"
                      >
                        Buka ↗
                      </a>
                    </summary>
                    <div className="space-y-3 border-t border-zinc-100 p-3">
                      <form action={updateLinkAction} className="space-y-2">
                        <input type="hidden" name="id" value={l.id} />
                        <Field label="Judul">
                          <input type="text" name="title" defaultValue={l.title} required className="input" />
                        </Field>
                        <Field label="URL">
                          <input type="url" name="url" defaultValue={l.url} required className="input" />
                        </Field>
                        <Field label="Kategori">
                          <select name="category" defaultValue={l.category} required className="input">
                            {LINK_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </Field>
                        <Field label="Catatan">
                          <input type="text" name="note" defaultValue={l.note ?? ""} className="input" />
                        </Field>
                        <button type="submit" className="btn-primary w-full">Simpan Perubahan</button>
                      </form>
                      <form action={deleteLinkAction}>
                        <input type="hidden" name="id" value={l.id} />
                        <ConfirmSubmitButton
                          message="Hapus tautan ini?"
                          className="w-full rounded-xl border border-red-200 bg-red-50 py-2 text-sm font-semibold text-red-600"
                        >
                          Hapus Tautan
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {links.length === 0 && (
        <p className="rounded-xl border border-dashed border-zinc-200 p-4 text-center text-xs text-zinc-400">
          Belum ada tautan tersimpan
        </p>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-500">{label}</span>
      {children}
    </label>
  );
}
