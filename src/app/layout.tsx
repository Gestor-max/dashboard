import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Order Status | Dashboard',
  description: 'Order and reviews status portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
