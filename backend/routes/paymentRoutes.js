import express from "express";
import { confirmPayment, createCheckoutSession } from "../controllers/paymentController.js";

const paymentRouter = express.Router();

import { verifyToken } from "../middlewares/auth.js";

paymentRouter.post("/create-checkout-session", verifyToken, createCheckoutSession);
paymentRouter.get("/confirm", confirmPayment)

export default paymentRouter;
