"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { AUTH_COOKIE } from "@/lib/auth";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  upsertBudget,
  deleteBudget,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  markMaintenanceDone,
  createAgenda,
  updateAgenda,
  deleteAgenda,
  createLink,
  updateLink,
  deleteLink,
} from "@/lib/db";
import { todayStr } from "@/lib/format";

const ALL_PATHS = ["/", "/keuangan", "/laporan", "/maintenance", "/agenda", "/links"];
function revalidateAll() {
  for (const p of ALL_PATHS) revalidatePath(p);
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}
function optStr(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return v === "" ? null : v;
}

export async function logoutAction() {
  cookies().delete(AUTH_COOKIE);
  redirect("/login");
}

// ---------- Transactions ----------

export async function createTransactionAction(formData: FormData) {
  await createTransaction({
    date: str(formData, "date"),
    amount: Number(str(formData, "amount")),
    category: str(formData, "category"),
    person: str(formData, "person"),
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function updateTransactionAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await updateTransaction(id, {
    date: str(formData, "date"),
    amount: Number(str(formData, "amount")),
    category: str(formData, "category"),
    person: str(formData, "person"),
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function deleteTransactionAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await deleteTransaction(id);
  revalidateAll();
}

// ---------- Budgets ----------

export async function upsertBudgetAction(formData: FormData) {
  const category = str(formData, "category");
  const amount = Number(str(formData, "amount"));
  if (amount > 0) {
    await upsertBudget(category, amount);
  } else {
    await deleteBudget(category);
  }
  revalidateAll();
}

// ---------- Maintenance ----------

export async function createMaintenanceAction(formData: FormData) {
  const type = str(formData, "type") as "rutin" | "adhoc";
  await createMaintenance({
    name: str(formData, "name"),
    object: str(formData, "object"),
    type,
    last_done_date: type === "rutin" ? str(formData, "last_done_date") : null,
    interval_months: type === "rutin" ? Number(str(formData, "interval_months")) : null,
    report_date: type === "adhoc" ? str(formData, "report_date") : null,
    status: type === "adhoc" ? str(formData, "status") || "Pending" : null,
  });
  revalidateAll();
}

export async function updateMaintenanceAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  const type = str(formData, "type") as "rutin" | "adhoc";
  await updateMaintenance(id, {
    name: str(formData, "name"),
    object: str(formData, "object"),
    type,
    last_done_date: type === "rutin" ? str(formData, "last_done_date") : null,
    interval_months: type === "rutin" ? Number(str(formData, "interval_months")) : null,
    report_date: type === "adhoc" ? str(formData, "report_date") : null,
    status: type === "adhoc" ? str(formData, "status") || "Pending" : null,
  });
  revalidateAll();
}

export async function deleteMaintenanceAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await deleteMaintenance(id);
  revalidateAll();
}

export async function markMaintenanceDoneAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  const name = str(formData, "name");
  const today = todayStr();
  await markMaintenanceDone(id, today);
  revalidateAll();
  const params = new URLSearchParams({
    prefill: "1",
    category: "Maintenance & Perbaikan",
    note: name,
    date: today,
  });
  redirect(`/keuangan?${params.toString()}`);
}

// ---------- Agenda ----------

export async function createAgendaAction(formData: FormData) {
  await createAgenda({
    title: str(formData, "title"),
    date: str(formData, "date"),
    type: str(formData, "type"),
    recurring_yearly: formData.get("recurring_yearly") === "on",
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function updateAgendaAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await updateAgenda(id, {
    title: str(formData, "title"),
    date: str(formData, "date"),
    type: str(formData, "type"),
    recurring_yearly: formData.get("recurring_yearly") === "on",
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function deleteAgendaAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await deleteAgenda(id);
  revalidateAll();
}

// ---------- Links ----------

export async function createLinkAction(formData: FormData) {
  await createLink({
    title: str(formData, "title"),
    url: str(formData, "url"),
    category: str(formData, "category"),
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function updateLinkAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await updateLink(id, {
    title: str(formData, "title"),
    url: str(formData, "url"),
    category: str(formData, "category"),
    note: optStr(formData, "note"),
  });
  revalidateAll();
}

export async function deleteLinkAction(formData: FormData) {
  const id = Number(str(formData, "id"));
  await deleteLink(id);
  revalidateAll();
}
