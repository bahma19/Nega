import { PaymentIntent } from 'stripe';
import { Stripe } from 'stripe';
import { Order } from '../models/order.model';
import { User } from '../models/user.model';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2020-08-27',
});

export const createPaymentIntent = async (amount: number, currency: string) => {
  try {
    const paymentIntent: PaymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
    });
    return paymentIntent;
  } catch (error) {
    throw new Error(`Payment Intent creation failed: ${error.message}`);
  }
};

export const confirmPayment = async (paymentIntentId: string) => {
  try {
    const paymentIntent: PaymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);
    return paymentIntent;
  } catch (error) {
    throw new Error(`Payment confirmation failed: ${error.message}`);
  }
};

export const handlePaymentWebhook = async (req: any) => {
  const event = req.body;

  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      // Handle successful payment here (e.g., update order status)
      break;
    case 'payment_intent.payment_failed':
      const paymentError = event.data.object;
      // Handle payment failure here
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }
};