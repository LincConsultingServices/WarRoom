'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, CreditCard, Loader2, Lock } from 'lucide-react'
import api, { isEmailNotVerified, isMfaRequired } from '@/src/lib/api'
import { useAttemptPrice } from '@/src/hooks/useAttemptPrice'
import { cn } from '@/lib/utils'
import {
  ChessboardCTA,
  ChessboardCrest,
  GoldDivider,
  SigilBadge,
  StoneCard,
} from '@/src/components/primitives'

interface PaywallProps {
  /** Leaves the paywall (back to the dashboard). */
  onBack: () => void
}

/**
 * Shown instead of the war-room setup to an individual founder with no paid
 * attempt. Paying opens Stripe Checkout; Stripe sends them back to the
 * dashboard, which credits the attempt. The backend refuses to start a war
 * room without a credit either way — this screen just says so up front.
 */
export function Paywall({ onBack }: PaywallProps) {
  const price = useAttemptPrice()
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')

  const handleCheckout = async () => {
    setPaying(true)
    setError('')
    try {
      const { url } = await api.payments.checkout()
      window.location.href = url
    } catch (err: unknown) {
      // Payments can require 2FA / a verified email — send them to set it up.
      if (isMfaRequired(err) || isEmailNotVerified(err)) {
        window.location.href = '/settings?tab=security'
        return
      }
      setError(err instanceof Error ? err.message : 'Could not open checkout. Please try again.')
      setPaying(false)
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col text-[color:var(--color-chessboard-ivory)]">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 110% 55% at 50% 0%, rgba(201,162,39,0.10) 0%, transparent 65%)',
        }}
      />

      <nav className="sticky top-0 z-20 flex items-center pl-4 pr-16 sm:pl-8 sm:pr-20 py-3.5 border-b border-[color:var(--color-chessboard-ash)]/25 bg-[color:var(--color-chessboard-void)]/85 backdrop-blur-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={paying}
          className="flex items-center gap-1.5 text-[color:var(--color-chessboard-smoke)] hover:text-[color:var(--color-chessboard-gold)] transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--color-chessboard-gold)]/60 rounded-[3px]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="text-[10px] uppercase tracking-[0.14em]">Dashboard</span>
        </button>
      </nav>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 sm:px-8 py-10">
        <StoneCard className="w-full max-w-lg p-6 sm:p-10 text-center">
          <div className="flex justify-center mb-5">
            <ChessboardCrest size={64} />
          </div>
          <div className="flex justify-center mb-4">
            <SigilBadge tone="gold" icon={Lock}>
              The War Room is sealed
            </SigilBadge>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-[0.02em] text-[color:var(--color-chessboard-ghost)]"
            style={{ fontFamily: 'var(--font-display)', lineHeight: 1.15 }}
          >
            Unlock your war room
          </h1>
          <p className="mt-4 text-sm leading-6 text-[color:var(--color-chessboard-smoke)]">
            Each war room attempt is <strong className="text-[color:var(--color-chessboard-gold)]">{price}</strong>{' '}
            for individual founders. One payment unlocks one full simulation: every stage, the
            investor war room and your competency report.
          </p>

          <GoldDivider variant="line" className="my-7" />

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-[3px] text-sm text-left"
            >
              {error}
            </div>
          )}

          <ChessboardCTA
            size="md"
            variant="primary"
            icon={paying ? Loader2 : CreditCard}
            onClick={handleCheckout}
            disabled={paying}
            className={cn(
              'w-full disabled:opacity-50 disabled:cursor-not-allowed',
              paying && '[&>svg]:animate-spin',
            )}
          >
            {paying ? 'Opening checkout…' : `Pay ${price} to enter`}
          </ChessboardCTA>

          <p className="mt-3 text-[11px] text-[color:var(--color-chessboard-smoke)]">
            Secure payment through Stripe. You&apos;ll be back on your dashboard, ready to start, right after.
          </p>
          <p className="mt-6 text-[11px] leading-5 text-[color:var(--color-chessboard-smoke)]">
            Joining through a cohort? Enter your batch code on the{' '}
            <Link href="/leaderboard" className="text-[color:var(--color-chessboard-gold)] hover:underline">
              Rankings page
            </Link>{' '}
            instead; cohort war rooms are covered by your programme.
          </p>
        </StoneCard>
      </main>
    </div>
  )
}

export default Paywall
