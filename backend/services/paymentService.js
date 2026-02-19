import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export const createCheckoutSession = async (bookingData) => {
    if (!stripe) throw new Error("Stripe API key is potentially missing in .env");

    const { carName, carImage, amount, successUrl, cancelUrl } = bookingData;

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
            {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: carName,
                        images: [carImage],
                    },
                    unit_amount: amount * 100,
                },
                quantity: 1,
            },
        ],
        mode: "payment",
        success_url: successUrl,
        cancel_url: cancelUrl,
    });

    return session;
};

export const confirmPayment = async (sessionId) => {
    // Implement logic to confirm payment status from Stripe if needed.
    // Usually handled via webhook or retrieval.
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session;
}
