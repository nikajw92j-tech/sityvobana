import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Georgian } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const georgian = Noto_Sans_Georgian({
  variable: '--font-georgian',
  subsets: ['georgian', 'latin'],
  weight: ['400', '600', '700'],
});

export const metadata: Metadata = {
  title: 'სიტყვობანა — ქართული სიტყვების თამაში',
  description: 'გამოიცანი 5-ასოიანი ქართული სიტყვა 6 ცდაში და გაიგე საინტერესო ფაქტები.',
};

export const viewport: Viewport = { themeColor: '#020617' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka" className={`${georgian.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-slate-950 text-slate-100">
        <header className="border-b border-slate-800">
          <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-xl font-bold tracking-wide text-white">
              სიტყვო<span className="text-emerald-400">ბანა</span>
            </Link>
            <div className="flex gap-4 text-sm text-slate-300">
              <Link href="/" className="hover:text-white">
                🎮 თამაში
              </Link>
              <Link href="/leaderboard" className="hover:text-white">
                🏆 ლიდერბორდი
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex flex-1 flex-col py-4">{children}</main>
        <footer className="py-4 text-center text-xs text-slate-500">
          სიტყვობანა · შემეცნებით-გასართობი თამაში · Next.js + MongoDB
        </footer>
      </body>
    </html>
  );
}
