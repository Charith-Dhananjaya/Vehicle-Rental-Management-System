import { registerUser, loginUser } from "../services/authService.js";
import { registerSchema, loginSchema } from "../validation/authValidation.js";

export const register = async (req, res) => {
  try {
    const { error } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const user = await registerUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const user = await loginUser(req.body.email, req.body.password);
    res.json(user);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

