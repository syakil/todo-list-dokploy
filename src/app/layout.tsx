import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Todo App — Next.js + SQLite (Dokploy Demo)",
  description: "Aplikasi Todo sederhana menggunakan Next.js dan SQLite untuk demo deployment di Dokploy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
