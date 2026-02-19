// models/carModel.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const carBookingSubSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    pickupDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    // Use same statuses as Booking for consistency
    status: {
      type: String,
      enum: ['pending', 'active', 'completed', 'cancelled', 'upcoming'],
      default: 'pending',
    },
  },
  { _id: false }
);

const carSchema = new Schema({
  make: { type: String, required: true, trim: true },
  model: { type: String, required: true, trim: true },
  year: { type: Number, required: true },
  color: { type: String, default: '' },
  category: { type: String, default: 'Sedan' },
  seats: { type: Number, default: 4 },
  transmission: { type: String, default: 'Automatic' },
  fuelType: { type: String, default: 'Gasoline' },
  mileage: { type: Number, default: 0 },
  dailyRate: { type: Number, required: true },
  status: { type: String, enum: ['available', 'rented', 'maintenance'], default: 'available' },
  image: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },

  // Compact booking "calendar" used as a cache for quick availability checks in the UI
  bookings: { type: [carBookingSubSchema], default: [] },
});

// Methods removed and moved to carService.js

carSchema.index({ 'bookings.bookingId': 1 });

const Car = mongoose.models.Car || mongoose.model('Car', carSchema);
export default Car;
