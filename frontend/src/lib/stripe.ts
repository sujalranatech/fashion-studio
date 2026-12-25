import Stripe from 'stripe';

export const getStripeInstance = () => {
  const secretKey = process.env.STRIPE_SECRET_KEY || '';

  if (!secretKey || secretKey === 'sk_test_placeholder') {
    return null;
  }

  return new Stripe(secretKey);
};


export function isCardCheckoutConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== "sk_test_placeholder" && process.env.STRIPE_WEBHOOK_SECRET);
}
