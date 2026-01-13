import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Board',
  description: 'A minimal project management app',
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
