import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { AuthProvider } from '@/lib/auth-provider'
import ParticleBackground from '@/components/animations/particles'
import { Toaster } from "@/components/ui/toaster"
import { deleteExpiredUnverifiedUsers } from '@/lib/cleanup'

const inter = Inter({ subsets: ['latin'] })

// Development-only cleanup job
if (process.env.NODE_ENV === "development") {
  // Run cleanup every minute
  setInterval(() => {
    deleteExpiredUnverifiedUsers()
  }, 60 * 1000)
}

export const metadata: Metadata = {
  title: 'ClipMyLink - Shorten Links & Earn Money',
  description: 'Monetize your links with the highest CPM rate of $6 per 1,000 views. Create short links and track analytics in real-time.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          <ParticleBackground />
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}