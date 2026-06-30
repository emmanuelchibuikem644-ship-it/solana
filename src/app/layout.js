import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import Toast from '@/components/Toast'

export const metadata = {
  title: 'Solana Investment Platform',
  description: "Earn daily by watching ads, listening to music, and referring friends.",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toast />
        </AuthProvider>
      </body>
    </html>
  )
}

