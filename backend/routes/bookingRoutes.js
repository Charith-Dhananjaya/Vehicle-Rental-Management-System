import express from 'express';
import {
  createBooking,
  getBookings,
  updateBooking,
  updateBookingStatus,
  deleteBooking,
  getMyBookings,

} from '../controllers/bookingController.js';
import { upload } from '../middlewares/upload.js';
import { verifyToken, admin } from '../middlewares/auth.js';

const bookingRouter = express.Router();

bookingRouter.post('/', verifyToken, upload.single('carImage'), createBooking);
bookingRouter.get('/', verifyToken, admin, getBookings); // Admin only
bookingRouter.get('/mybooking', verifyToken, getMyBookings);
bookingRouter.put('/:id', verifyToken, admin, upload.single('carImage'), updateBooking); // Admin
bookingRouter.patch('/:id/status', verifyToken, admin, updateBookingStatus); // Admin
bookingRouter.delete('/:id', verifyToken, admin, deleteBooking); // Admin

export default bookingRouter;
