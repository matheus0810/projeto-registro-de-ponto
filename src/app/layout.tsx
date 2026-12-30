import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import '@fontsource-variable/instrument-sans'
import './globals.css'

const oswald = localFont({ src: './fonts/Oswald.ttf', variable: '--font-oswald', weight: '200 700' })

export const metadata: Metadata = {
  title: { default: "In N' Out", template: "%s · In N' Out" },
  description: 'Registro de ponto e controle de horas trabalhadas.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef2f6' },
    { media: '(prefers-color-scheme: dark)', color: '#0e151d' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={oswald.variable}>
      <body>{children}</body>
    </html>
  )
}
