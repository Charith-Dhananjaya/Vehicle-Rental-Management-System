import Car from "../models/carModel.js";

// Helper to check range overlap
function rangesOverlap(aStart, aEnd, bStart, bEnd) {
    return aStart <= bEnd && bStart <= aEnd;
}

export const getAllCars = async (queryParams) => {
    const page = Number(queryParams.page) || 1;
    const limit = Number(queryParams.limit) || 12;
    const search = queryParams.search || "";
    const category = queryParams.category || "";
    const status = queryParams.status || "";

    const query = {};
    if (search) {
        query.$or = [
            { make: { $regex: search, $options: "i" } },
            { model: { $regex: search, $options: "i" } },
            { color: { $regex: search, $options: "i" } },
        ];
    }
    if (category) query.category = category;
    if (status) query.status = status;

    const total = await Car.countDocuments(query);
    const cars = await Car.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    // Calculate availability summary for each car
    const now = new Date();
    const carsWithAvailability = cars.map((car) => {
        const plain = car.toObject ? car.toObject() : car;
        plain.availability = getAvailabilitySummary(car, now);
        return plain;
    });

    return {
        page,
        pages: Math.ceil(total / limit),
        total,
        data: carsWithAvailability,
    };
};

export const getCarById = async (id) => {
    const car = await Car.findById(id);
    if (!car) throw new Error("Car not found");

    const plain = car.toObject();
    plain.availability = getAvailabilitySummary(car, new Date());
    return plain;
};

export const createCar = async (carData) => {
    const car = new Car(carData);
    return await car.save();
};

export const updateCar = async (id, carData) => {
    const car = await Car.findByIdAndUpdate(id, carData, { new: true });
    if (!car) throw new Error("Car not found");
    return car;
};

export const deleteCar = async (id) => {
    const car = await Car.findByIdAndDelete(id);
    if (!car) throw new Error("Car not found");
    return car;
};

// Availability Logic moved from Model
const getAvailabilitySummary = (car, nowDate) => {
    const now = new Date(nowDate);

    const blockable = (car.bookings || [])
        .filter((b) => ["pending", "active", "upcoming"].includes(b.status))
        .map((b) => ({
            ...b,
            pickupDate: new Date(b.pickupDate),
            returnDate: new Date(b.returnDate),
        }))
        .sort((x, y) => x.pickupDate - y.pickupDate);

    const active = blockable.find(
        (b) => b.pickupDate <= now && now <= b.returnDate
    );
    if (active) {
        const msLeft = active.returnDate - now;
        const daysRemaining = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
        return {
            state: "booked",
            daysRemaining: Math.max(daysRemaining, 0),
            until: active.returnDate,
            bookingId: active.bookingId,
        };
    }

    const next = blockable.find((b) => b.pickupDate > now);
    if (next) {
        const msAvailable = next.pickupDate - now;
        const daysAvailable = Math.floor(msAvailable / (1000 * 60 * 60 * 24));
        return {
            state: "available_until_reservation",
            daysAvailable: Math.max(daysAvailable, 0),
            nextBookingStarts: next.pickupDate,
            bookingId: next.bookingId,
        };
    }

    return { state: "fully_available" };
};

export const checkAvailability = (car, requestedPickup, requestedReturn) => {
    if (!requestedPickup || !requestedReturn) return false;
    const start = new Date(requestedPickup);
    const end = new Date(requestedReturn);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
    if (start > end) return false;

    const blockingStatuses = ['pending', 'active', 'upcoming'];

    for (const b of car.bookings || []) {
        if (!blockingStatuses.includes(b.status)) continue;
        const bStart = new Date(b.pickupDate);
        const bEnd = new Date(b.returnDate);
        if (rangesOverlap(start, end, bStart, bEnd)) return false;
    }
    return true;
}
