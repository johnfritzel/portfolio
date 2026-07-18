import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import NavScroll from '@/components/NavScroll';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

const title = 'John Fritzel Macalisang | AI Solutions Engineer';
const description =
  'Portfolio of John Fritzel Macalisang, AI Solutions Engineer. Python, SQL, JavaScript, n8n, Power Automate, Zapier, Power BI, Git, Docker.';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000',
  ),
  title,
  description,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    title,
    description,
    images: ['/img/profile.png'],
  },
  twitter: {
    card: 'summary',
    title,
    description,
    images: ['/img/profile.png'],
  },
};

const themeBootstrapScript = `
(function () {
  try {
    if (localStorage.getItem('theme') !== 'dark') {
      document.documentElement.dataset.theme = 'light';
    }
  } catch (_) { document.documentElement.dataset.theme = 'light'; }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        <noscript>
          <style>{`.reveal { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
      </head>
      <body className={inter.className}>
        <Nav />
        <NavScroll />
        {children}
        <Footer />
      </body>
    </html>
  );
}
