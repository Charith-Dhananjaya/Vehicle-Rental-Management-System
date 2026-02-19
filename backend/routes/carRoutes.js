// routes/carRoutes.js
import express from 'express';
import {
  createCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar
} from '../controllers/carController.js';
import { upload } from '../middlewares/upload.js';
import { verifyToken, admin } from '../middlewares/auth.js';

const carRouter = express.Router();

carRouter.get('/', getCars);
carRouter.get('/:id', getCarById);

// Admin only routes
carRouter.post('/', verifyToken, admin, upload.single('image'), createCar);
carRouter.put('/:id', verifyToken, admin, upload.single('image'), updateCar);
carRouter.delete('/:id', verifyToken, admin, deleteCar);

export default carRouter;
