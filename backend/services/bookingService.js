import mongoose from "mongoose";
import Booking from "../models/bookingModel.js";
import Car from "../models/carModel.js";

const BLOCKING_STATUSES = ["pending", "active", "upcoming"];

export const createBooking = async (userId, bookingData, carInput) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const { pickupDate, returnDate } = bookingData;
        const pickup = new Date(pickupDate);
        const ret = new Date(returnDate);

        // Validate car and availability
        let carSummary;
        if (typeof carInput === 'string') {
            const carDoc = await Car.findById(carInput).session(session).lean();
            if (!carDoc) throw new Error("Car not found");
            carSummary = {
                id: carDoc._id,
                make: carDoc.make,
                model: carDoc.model,
                dailyRate: carDoc.dailyRate,
                image: carDoc.image
            };
        } else {
            // Assume it's an object with id
            carSummary = carInput;
        }

        const start = new Date(pickupDate);
        const end = new Date(returnDate);

        // Check overlap
        const overlapping = await Booking.findOne({
            "car.id": carSummary.id,
            status: { $in: BLOCKING_STATUSES },
            $or: [
                { pickupDate: { $lte: end }, returnDate: { $gte: start } }
            ]
        }).session(session);

        if (overlapping) {
            throw new Error("Car is already booked for these dates");
        }

        const newBooking = await Booking.create([{
            ...bookingData,
            userId,
            car: carSummary,
            pickupDate,
            returnDate
        }], { session });

        // Update Car bookings
        await Car.findByIdAndUpdate(carSummary.id, {
            $push: {
                bookings: {
                    bookingId: newBooking[0]._id,
                    pickupDate,
                    returnDate,
                    status: bookingData.status || 'pending'
                }
            }
        }, { session });

        await session.commitTransaction();
        return newBooking[0];
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

export const getAllBookings = async (query = {}) => {
    return await Booking.find(query).sort({ createdAt: -1 });
};

export const getMyBookings = async (userId) => {
    return await Booking.find({ userId }).sort({ createdAt: -1 });
};

export const updateBookingStatus = async (id, status) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const booking = await Booking.findByIdAndUpdate(id, { status }, { new: true, session });
        if (!booking) throw new Error("Booking not found");

        if (booking.car && booking.car.id) {
            // Sync with Car
            // Check if we need to remove or update
            if (!BLOCKING_STATUSES.includes(status)) {
                // Remove from car bookings
                await Car.findByIdAndUpdate(booking.car.id, {
                    $pull: { bookings: { bookingId: id } }
                }, { session });
            } else {
                // Update status in car bookings
                // It's hard to update an element in array by sub-field in one go if we don't know index
                // Easiest is pull and push, or arrayFilters
                await Car.findByIdAndUpdate(booking.car.id, {
                    $pull: { bookings: { bookingId: id } }
                }, { session });

                await Car.findByIdAndUpdate(booking.car.id, {
                    $push: {
                        bookings: {
                            bookingId: id,
                            pickupDate: booking.pickupDate,
                            returnDate: booking.returnDate,
                            status: status
                        }
                    }
                }, { session });
            }
        }

        await session.commitTransaction();
        return booking;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
};

export const deleteBooking = async (id) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const booking = await Booking.findByIdAndDelete(id, { session });
        if (!booking) throw new Error("Booking not found");

        if (booking.car && booking.car.id) {
            await Car.findByIdAndUpdate(booking.car.id, {
                $pull: { bookings: { bookingId: id } }
            }, { session });
        }
        await session.commitTransaction();
        return booking;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        session.endSession();
    }
}
