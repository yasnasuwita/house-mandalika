import type { Metadata, Viewport } from "next";
import "./globals.css";
import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Casa de Mandalika",
  description: "Manajemen rumah & rumah tangga keluarga Mandalika",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-zinc-200">
        <div className="mx-auto flex min-h-screen max-w-md flex-col sm:my-6 sm:min-h-[calc(100vh-3rem)] sm:border sm:border-zinc-300 sm:shadow-xl">
          <TopBar />
          <main className="flex-1 bg-[#f9f9f7] px-4 pb-6 pt-4">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
