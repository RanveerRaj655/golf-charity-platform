import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('session_id')

  if (!sessionId) {
    return NextResponse.redirect(new URL('/subscribe?error=true', request.url))
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['subscription'],
  })

  if (session.payment_status === 'paid' || session.status === 'complete') {
    const supabase = await createClient()
    const userId = session.metadata?.user_id
    const planType = session.metadata?.plan_type as 'monthly' | 'yearly'
    const stripeSubscription = session.subscription as any

    if (userId) {
      await (supabase.from('subscriptions') as any).upsert({
        user_id: userId,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: stripeSubscription.id,
        plan_type: planType,
        status: 'active',
        current_period_end: new Date(
          stripeSubscription.current_period_end * 1000
        ).toISOString(),
      }, { onConflict: 'stripe_subscription_id' })
    }

    return NextResponse.redirect(
      new URL('/dashboard?subscribed=true', request.url)
    )
  }

  return NextResponse.redirect(new URL('/subscribe?error=true', request.url))
}