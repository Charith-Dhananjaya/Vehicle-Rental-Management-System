import * as bookingService from "../services/bookingService.js";

export const createBooking = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : null;
    const booking = await bookingService.createBooking(userId, req.body, req.body.car);
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getAllBookings(req.query);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getMyBookings(req.user._id);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const booking = await bookingService.updateBookingStatus(req.params.id, req.body.status);
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteBooking = async (req, res) => {
  try {
    await bookingService.deleteBooking(req.params.id);
    res.json({ message: "Booking removed" });
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

// Deprecated or simplified updateBooking
export const updateBooking = async (req, res) => {
  // For now, simpler implementation or redirect to status update
  res.status(501).json({ message: "Full update not implemented in refactor yet, use status update" });
}
