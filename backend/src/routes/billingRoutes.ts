import { Router, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../config/db';
import { AuthenticatedRequest, authMiddleware } from '../middleware/authMiddleware';

const router = Router();

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
let stripe: Stripe | null = null;

if (STRIPE_SECRET_KEY) {
  stripe = new Stripe(STRIPE_SECRET_KEY, {
    apiVersion: '2023-10-16' as any,
  });
}

// POST /api/billing/checkout - Create a checkout session (or simulated upgrade if Stripe keys are missing)
router.post('/checkout', authMiddleware as any, async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id || '';
  const { plan } = req.body; // e.g. "PRO"

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscriptions: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // SIMULATED FLOW (if Stripe credentials are not provided)
    if (!stripe) {
      console.warn('Stripe secret key missing. Simulating upgrade for local development...');
      
      // Update subscription in DB to mock PRO subscription
      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          plan: plan || 'PRO',
          status: 'active',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
        update: {
          plan: plan || 'PRO',
          status: 'active',
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        }
      });

      return res.json({
        simulated: true,
        message: 'Successfully upgraded subscription via simulation mode.',
        url: `${req.headers.origin}/billing?success=true`
      });
    }

    // REAL STRIPE FLOW
    // Find stripe customer or create one
    let customerId = user.subscriptions[0]?.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || undefined
      });
      customerId = customer.id;
      
      await prisma.subscription.upsert({
        where: { userId },
        create: { userId, stripeCustomerId: customer.id },
        update: { stripeCustomerId: customer.id }
      });
    }

    // Create session
    const priceId = process.env.STRIPE_PRO_PRICE_ID || 'price_mock_123';
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${req.headers.origin}/billing?success=true`,
      cancel_url: `${req.headers.origin}/billing?success=false`,
    });

    return res.json({ url: session.url });
  } catch (error: any) {
    return res.status(500).json({ error: `Checkout initialization failed: ${error.message}` });
  }
});

// POST /api/billing/webhook - Stripe payment webhooks
router.post('/webhook', async (req: any, res: Response) => {
  if (!stripe) {
    return res.status(400).json({ error: 'Stripe is not active.' });
  }

  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret || '');
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        const stripeSub = await stripe.subscriptions.retrieve(subscriptionId);

        await prisma.subscription.updateMany({
          where: { stripeCustomerId: customerId },
          data: {
            stripeSubscriptionId: subscriptionId,
            status: stripeSub.status,
            plan: 'PRO',
            currentPeriodEnd: new Date(stripeSub.current_period_end * 1000),
          }
        });
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status,
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          }
        });
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: 'canceled',
            plan: 'FREE',
          }
        });
        break;
      }
    }

    return res.json({ received: true });
  } catch (error: any) {
    return res.status(500).json({ error: `Webhook handling failed: ${error.message}` });
  }
});

export default router;
