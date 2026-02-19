import * as paymentService from "../services/paymentService.js";

export const createCheckoutSession = async (req, res) => {
  try {
    const session = await paymentService.createCheckoutSession(req.body);
    res.json({ id: session.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const confirmPayment = async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id) return res.status(400).json({ message: "Session ID required" });
    const session = await paymentService.confirmPayment(session_id);
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
