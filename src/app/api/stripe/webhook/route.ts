import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { createServiceClient } from '@/lib/supabase/service'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createServiceClient()

  switch (event.type) {
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const userId = sub.metadata?.user_id

      if (userId) {
        await (supabase.from('subscriptions') as any).upsert({
          user_id: userId,
          stripe_customer_id: sub.customer as string,
          stripe_subscription_id: sub.id,
          plan_type: (sub.metadata?.plan_type as 'monthly' | 'yearly') || 'monthly',
          status: sub.status === 'active' ? 'active' :
            sub.status === 'past_due' ? 'past_due' :
              sub.status === 'canceled' ? 'cancelled' : 'inactive',
          current_period_end: new Date(
            (sub as any).current_period_end * 1000
          ).toISOString(),
        }, { onConflict: 'stripe_subscription_id' })
      }
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription

      await (supabase
        .from('subscriptions') as any)
        .update({
          status: 'cancelled',
          cancelled_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', sub.id)
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      const subscriptionId = (invoice as any).subscription

      if (subscriptionId) {
        await (supabase
          .from('subscriptions') as any)
          .update({ status: 'past_due' })
          .eq('stripe_subscription_id', subscriptionId)
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}