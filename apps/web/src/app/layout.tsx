import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'

import { UserMenu } from 'features/auth'
import { env } from 'shared/lib/env'
import { messages } from 'shared/lib/messages'
import { EmotionRegistry } from 'shared/styles/emotion-registry'
import { GlobalStyles } from 'shared/styles/global-styles'
import { MotionProvider } from 'shared/styles/motion-provider'
import { Container } from 'shared/ui/Container/container.index'
import { Footer } from 'shared/ui/Footer/footer.index'
import { Header } from 'shared/ui/Header/header.index'

import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

const NO_SCRIPT_REVEAL =
  '[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}'

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: `${messages.brand} · 주식 수익률 계산기`, template: `%s · ${messages.brand}` },
  description:
    '평단가와 수량으로 평가손익·수익률을 바로 계산하고, 보유 종목을 저장해 실시간으로 평가해요.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0e10' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='ko' className={inter.variable}>
      <body>
        <noscript>
          <style>{NO_SCRIPT_REVEAL}</style>
        </noscript>
        <EmotionRegistry>
          <GlobalStyles />
          <MotionProvider>
            <Providers>
              <Header actions={<UserMenu />} />
              <Container>{children}</Container>
              <Footer />
            </Providers>
          </MotionProvider>
        </EmotionRegistry>
      </body>
    </html>
  )
}
