import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Viandas — Sistema de Pedidos Semanales',
  description: 'Gestión moderna y digitalizada de menús y pedidos semanales de viandas caseras.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col font-sans antialiased text-stone-900 bg-[#FAF8F5]">
        {children}
      </body>
    </html>
  );
}

