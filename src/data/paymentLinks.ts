/** Payment accounts that can make a link for any amount (Paddle and Lemon Squeezy sell fixed products). */
export const PROVIDER_NAMES: Record<string, string> = { stripe: "Stripe", paypal: "PayPal", paystack: "Paystack", flutterwave: "Flutterwave" };

/** The line put into a reply when a link is made. */
export const paymentLinkText = (description: string, label: string, url: string) => `Here's your payment link for ${description} (${label}): ${url}`;
