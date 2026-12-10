import type { Metadata } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ServiceWorkerRegister } from '@/components/layout/ServiceWorkerRegister';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans-injected',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono-injected',
  weight: ['400', '500', '600'],
});

const basePath = process.env.NODE_ENV === 'production' ? '/better-ktu-notes' : '';
const OG_IMAGE_URL = 'https://ratherpixelate.github.io/better-ktu-notes/og-image-v2.png';

export const metadata: Metadata = {
  metadataBase: new URL('https://ratherpixelate.github.io/better-ktu-notes/'),
  alternates: {
    canonical: 'https://ratherpixelate.github.io/better-ktu-notes/',
  },
  title: {
    default: 'BetterKTUNotes · KTU 2024 Scheme Notes',
    template: '%s · BetterKTUNotes',
  },
  description:
    'Syllabus-aligned lecture & revision notes, worked derivations, and exam-focused guides for the KTU 2024 Scheme.',
  verification: {
    google: '62Y6TgvDOe7kKQfXWwdYuYnzZxeAMZkjKqErKv4UWQk',
  },
  openGraph: {
    title: 'BetterKTUNotes · KTU 2024 Scheme Notes',
    description:
      'Direct syllabus study notes without textbook fluff for APJ Abdul Kalam Technological University (KTU) 2024 Scheme.',
    url: 'https://ratherpixelate.github.io/better-ktu-notes/',
    siteName: 'BetterKTUNotes',
    type: 'website',
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'BetterKTUNotes · KTU 2024 Scheme Notes',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BetterKTUNotes · KTU 2024 Scheme Notes',
    description:
      'Direct syllabus study notes without textbook fluff for APJ Abdul Kalam Technological University (KTU) 2024 Scheme.',
    images: [OG_IMAGE_URL],
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon.svg`, type: 'image/svg+xml' },
      { url: `${basePath}/favicon.ico`, sizes: '32x32' },
    ],
    apple: [
      { url: `${basePath}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: `${basePath}/manifest.webmanifest`,
  other: {
    copyright: '© 2026 BetterKTUNotes. All Rights Reserved.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('bkn-theme');var t=s;if(!t||(t!=='dark'&&t!=='light')){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'BetterKTUNotes',
              url: 'https://ratherpixelate.github.io/better-ktu-notes/',
              description:
                'Syllabus-aligned study notes, derivations, and exam guides for APJ Abdul Kalam Technological University (KTU) 2024 Scheme.',
              publisher: {
                '@type': 'Organization',
                name: 'BetterKTUNotes',
              },
              copyrightYear: 2026,
              copyrightHolder: {
                '@type': 'Organization',
                name: 'BetterKTUNotes',
              },
            }),
          }}
        />
      </head>
      <body>
        <ServiceWorkerRegister />
        <Navbar />
        {children}
        <Footer />
        <Script
          strategy="afterInteractive"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "bf58f5fa5dc7458a94a865a1a71392c8", "spa": true}'
        />
      </body>
    </html>
  );
}
