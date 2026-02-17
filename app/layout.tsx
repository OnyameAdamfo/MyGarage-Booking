import type { Metadata } from "next";
import "./main.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from 'sonner';
import { SALON_CONFIG } from '@/lib/config';

export const metadata: Metadata = {
  title: `${SALON_CONFIG.name} | Professional Car Service & Repair`,
  description: "Expert vehicle servicing, MOTs, diagnostics & repairs. Book online instantly. Free MOT history check. Transparent pricing with no hidden fees. Trusted by local drivers.",
  keywords: ["garage", "car service", "MOT", "vehicle repair", "mechanic", "car booking", "diagnostics", "brake repair", "tyre fitting"],
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/icon.png',
  },
  openGraph: {
    title: `${SALON_CONFIG.name} | Book Your Car Service Online`,
    description: "Expert vehicle servicing, MOTs, diagnostics & repairs. Book online instantly. Free MOT history check included.",
    type: 'website',
    locale: 'en_GB',
    siteName: SALON_CONFIG.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SALON_CONFIG.name} | Book Your Car Service Online`,
    description: "Expert vehicle servicing, MOTs, diagnostics & repairs. Book online instantly.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: SALON_CONFIG.name,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{
          '--color-primary': 'hsl(210, 100%, 50%)',
          '--color-primary-hover': 'hsl(210, 100%, 45%)',
          '--color-accent': 'hsl(45, 100%, 50%)',
          '--color-bg-body': 'hsl(220, 15%, 10%)',
          '--color-bg-surface': 'hsl(220, 15%, 15%)',
          '--color-bg-glass': 'hsla(220, 15%, 16%, 0.85)',
          '--color-text-main': 'hsl(0, 0%, 100%)',
          '--color-text-muted': 'hsl(220, 20%, 70%)',
          '--color-border': 'hsl(220, 15%, 25%)',
          '--radius-sm': '4px',
          '--radius-md': '8px',
          '--radius-lg': '12px',
          '--radius-full': '9999px',
          '--shadow-glass': '0 8px 32px 0 rgba(15, 23, 42, 0.05)',
          backgroundColor: 'var(--color-bg-body)',
          color: 'var(--color-text-main)',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
        } as React.CSSProperties}
      >

        <Navbar />
        <main style={{ paddingTop: '100px', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          {children}
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
