import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Estado de Orden | Dashboard',
  description: 'Consulta de estado de orden y reseñas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
