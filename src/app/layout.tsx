import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Workwell | Remote Employee Wellness', template: '%s | Workwell' },
  description: 'Build small, sustainable wellbeing habits for the way you work.',
};

export const runtime = 'nodejs';

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: '#fbfaf6',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
