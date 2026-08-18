import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { RealtimeProvider } from '@/components/layout/RealtimeProvider';
import { AppShell } from '@/components/layout/AppShell';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
});

export const metadata: Metadata = {
  title: 'SiMONI-TANI KALTENG | Sistem Monitoring IoT Pertanian Dinas',
  description:
    'Sistem Monitoring Presisi Pertanian Terpadu Dinas TPHP Provinsi Kalimantan Tengah berbasis IoT ESP32, Real-Time MQTT, dan OTA Firmware Management.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`h-full bg-slate-50 ${plusJakartaSans.variable}`}>
      <head>
        {/* FontAwesome Icons */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
        />
        {/* Leaflet CSS */}
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
      </head>
      <body className="h-full min-h-screen flex flex-col antialiased">
        <RealtimeProvider>
          <AppShell>{children}</AppShell>
        </RealtimeProvider>
      </body>
    </html>
  );
}
