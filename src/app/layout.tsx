import type { Metadata, Viewport } from 'next'
import { Rubik, Bebas_Neue } from 'next/font/google'
import '@/styles/globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import FloatingCTA from '@/components/layout/FloatingCTA'
import AccessibilityWidget from '@/components/layout/AccessibilityWidget'
import { A11yPanelProvider } from '@/components/layout/A11yPanelContext'
import GSAPInit from '@/components/layout/GSAPInit'
import JsonLd from '@/components/seo/JsonLd'
import { siteGraph } from '@/lib/schema'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, absoluteUrl } from '@/lib/site'

const OG_IMAGE = absoluteUrl('/images/og/og-image.jpg')

const rubik = Rubik({
  subsets: ['hebrew', 'latin'],
  variable: '--font-rubik',
})

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'NUTZ Calisthenics',
  description: 'קליסטניקס אונליין עם ליאב ברודש',
  icons: {
    icon: [
      { url: '/favicon/favicon.ico', sizes: 'any' },
      { url: '/favicon/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: '/favicon/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        width: 1036,
        height: 1168,
        alt: 'NUTZ Calisthenics - לוגו',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <body className={`${rubik.variable} ${bebasNeue.variable}`}>
        <JsonLd data={siteGraph} />
        <GSAPInit />
        {/* Shares the a11y panel's open state between Header (mobile toggle) and AccessibilityWidget */}
        <A11yPanelProvider>
          <Header />
          {children}
          <Footer />
          {/* Bottom action bar: both pinned to the same line, each in its corner (RTL: a11y right, CTA left).
              Below md the a11y toggle lives in the header: justify-end keeps the CTA on the left and
              min-h-12 keeps the bar as tall as the hidden 3rem button, so the CTA does not drop. */}
          <div className="fixed inset-x-6 bottom-6 z-[60] flex items-center justify-between max-md:justify-end max-md:min-h-12 pointer-events-none">
            <AccessibilityWidget />
            <FloatingCTA />
          </div>
        </A11yPanelProvider>
      </body>
    </html>
  )
}
