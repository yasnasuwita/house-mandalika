export type Person = "Saya" | "Suami";

export type Transaction = {
  id: number;
  date: string; // YYYY-MM-DD
  amount: number;
  category: string;
  person: Person;
  note: string | null;
  created_at: string;
};

export type Budget = {
  category: string;
  amount: number;
};

export type MaintenanceType = "rutin" | "adhoc";
export type AdhocStatus = "Pending" | "Proses" | "Selesai";
export type MaintenanceObject = "Rumah" | "Kendaraan" | "Elektronik" | "Lainnya";

export type MaintenanceItem = {
  id: number;
  name: string;
  object: MaintenanceObject;
  type: MaintenanceType;
  last_done_date: string | null;
  interval_months: number | null;
  report_date: string | null;
  status: AdhocStatus | null;
  created_at: string;
};

export type AgendaType = "Ulang Tahun" | "Appointment" | "Liburan" | "Lainnya";

export type AgendaEvent = {
  id: number;
  title: string;
  date: string;
  type: AgendaType;
  recurring_yearly: boolean;
  note: string | null;
  created_at: string;
};

export type LinkCategory =
  | "Rumah/Properti"
  | "Kendaraan"
  | "Dokumen Keluarga"
  | "Keuangan/Perbankan"
  | "Langganan"
  | "Contact";

export type LinkItem = {
  id: number;
  title: string;
  url: string;
  category: LinkCategory;
  note: string | null;
  created_at: string;
};
