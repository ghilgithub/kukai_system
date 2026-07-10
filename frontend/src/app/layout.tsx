import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ToastDisplay from '@/components/Toast';

export const metadata: Metadata = {
  title: '句会Webシステム',
  description: 'オンラインで俳句を楽しむ句会システム。投句から選句、結果発表まで一貫して行えます。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <AuthProvider>
          <ToastProvider>
            <Header />
            <main style={{ minHeight: 'calc(100vh - var(--header-height) - 80px)' }}>
              {children}
            </main>
            <Footer />
            <ToastDisplay />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
