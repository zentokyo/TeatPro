import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'ИС «ТеатPRO» — Информационная система театра',
  description: 'Интеллектуальная панель управления театром: кадровый учет, репертуарная сетка, кастинг и билетная касса.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${inter.variable} h-full dark`}>
      <body className="min-h-full bg-slate-950 text-slate-100 font-sans antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
