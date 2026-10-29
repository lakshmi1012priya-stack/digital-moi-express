import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Digital Moi Express",
  description: "Digitizing traditional wedding gift cash payments (Moi)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-violet-50 min-h-screen`}>
        <header className="bg-white border-b border-violet-100 px-4 py-3">
          <nav className="mx-auto max-w-5xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="Digital Moi Express logo" className="h-7 w-7" />
              <span className="font-bold text-violet-800 text-sm">Digital Moi Express</span>
            </div>
            <div className="flex gap-1">
              <Link href="/pay" className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-violet-50 hover:text-violet-700 transition">Pay</Link>
              <Link href="/bride" className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-rose-50 hover:text-rose-700 transition">💍 Bride</Link>
              <Link href="/groom" className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition">🎊 Groom</Link>
              <Link href="/ledger" className="px-3 py-1.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-violet-50 hover:text-violet-700 transition">Ledger</Link>
            </div>
          </nav>
        </header>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
