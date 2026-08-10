export const EXPENSE_CATEGORIES = [
  "Makan & Minum",
  "Transportasi",
  "Rumah Tangga",
  "Kesehatan",
  "Pendidikan",
  "Hiburan & Belanja",
  "Tagihan & Utilitas",
  "Zakat & Donasi",
  "Maintenance & Perbaikan",
  "Lainnya",
] as const;

// Fixed color per category (identity, not rank) — validated categorical palette
// (dataviz skill) extended with two semantic extra tones for the 9th/10th category.
export const CATEGORY_COLORS: Record<string, string> = {
  "Makan & Minum": "#2a78d6",
  "Transportasi": "#eb6834",
  "Rumah Tangga": "#1baf7a",
  "Kesehatan": "#eda100",
  "Pendidikan": "#e87ba4",
  "Hiburan & Belanja": "#008300",
  "Tagihan & Utilitas": "#4a3aa7",
  "Zakat & Donasi": "#e34948",
  "Maintenance & Perbaikan": "#8a5a44",
  "Lainnya": "#8a8a86",
};

export const PEOPLE = ["Saya", "Suami"] as const;

export const MAINTENANCE_OBJECTS = ["Rumah", "Kendaraan", "Elektronik", "Lainnya"] as const;

export const ADHOC_STATUSES = ["Pending", "Proses", "Selesai"] as const;

export const AGENDA_TYPES = ["Ulang Tahun", "Appointment", "Liburan", "Lainnya"] as const;

export const AGENDA_TYPE_BADGE: Record<string, string> = {
  "Ulang Tahun": "bg-pink-100 text-pink-700",
  "Appointment": "bg-blue-100 text-blue-700",
  "Liburan": "bg-emerald-100 text-emerald-700",
  "Lainnya": "bg-zinc-100 text-zinc-700",
  "Maintenance": "bg-orange-100 text-orange-700",
};

export const AGENDA_TYPE_DOT: Record<string, string> = {
  "Ulang Tahun": "#e87ba4",
  "Appointment": "#2a78d6",
  "Liburan": "#1baf7a",
  "Lainnya": "#8a8a86",
  "Maintenance": "#eb6834",
};

export const LINK_CATEGORIES = [
  "Rumah/Properti",
  "Kendaraan",
  "Dokumen Keluarga",
  "Keuangan/Perbankan",
  "Langganan",
  "Contact",
] as const;
