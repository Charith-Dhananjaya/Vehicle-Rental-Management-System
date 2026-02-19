// src/components/MyBookings/MyBookings.jsx
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Car,
  Calendar,
  MapPin,
  Filter,
  X,
  CheckCircle,
  Clock,
  XCircle,
  User,
  CreditCard,
  Receipt,
  ArrowRight,
  AlertCircle
} from "lucide-react";

const API_BASE = "http://localhost:5000";
const TIMEOUT = 15000;

// ---------- Helpers ----------
const safeAccess = (fn, fallback = "") => {
  try {
    const v = fn();
    return v === undefined || v === null ? fallback : v;
  } catch {
    return fallback;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return Number.isNaN(d.getTime())
    ? String(dateString)
    : d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
};

const formatPrice = (price) => {
  const num = typeof price === "number" ? price : Number(price) || 0;
  return num.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
};

const daysBetween = (start, end) => {
  try {
    const a = new Date(start);
    const b = new Date(end);
    if (Number.isNaN(a) || Number.isNaN(b)) return 0;
    return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
  } catch {
    return 0;
  }
};

const normalizeBooking = (booking) => {
  const getCarData = () => {
    if (!booking) return {};
    if (typeof booking.car === "string") return { name: booking.car };
    if (booking.car && typeof booking.car === "object") {
      const snapshot = { ...booking.car };
      if (snapshot.id && typeof snapshot.id === "object") {
        const populated = { ...snapshot.id };
        delete snapshot.id;
        return { ...snapshot, ...populated };
      }
      return snapshot;
    }
    return {};
  };

  const carObj = getCarData();
  const details = booking.details || {};
  const address = booking.address || {};

  const image =
    safeAccess(() => booking.carImage) ||
    safeAccess(() => carObj.image) ||
    "https://via.placeholder.com/800x450.png?text=No+Image";

  const pickupDate =
    safeAccess(() => booking.pickupDate) ||
    safeAccess(() => booking.dates?.pickup) ||
    booking.pickup ||
    null;

  const returnDate =
    safeAccess(() => booking.returnDate) ||
    safeAccess(() => booking.dates?.return) ||
    booking.return ||
    null;

  const normalized = {
    id: booking._id || booking.id || String(Math.random()).slice(2, 8),
    car: {
      make: carObj.make || carObj.name || "Unnamed Car",
      image,
      year: carObj.year || carObj.modelYear || "",
      category: carObj.category,
      seats: details.seats || carObj.seats || 4,
      transmission:
        details.transmission || carObj.transmission || carObj.gearbox || "",
      fuelType:
        details.fuelType ||
        details.fuel ||
        carObj.fuelType ||
        carObj.fuel ||
        carObj.fuel_type ||
        "",
      mileage:
        details.mileage || carObj.mileage || carObj.kmpl || carObj.mpg || "",
    },
    user: {
      name: booking.customer || safeAccess(() => booking.user?.name) || "Guest",
      email: booking.email || safeAccess(() => booking.user?.email) || "",
      phone: booking.phone || safeAccess(() => booking.user?.phone) || "",
      address:
        address.street || address.city || address.state
          ? `${address.street || ""}${address.city ? ", " + address.city : ""}${address.state ? ", " + address.state : ""
          }`
          : safeAccess(() => booking.user?.address) || "",
    },
    dates: { pickup: pickupDate, return: returnDate },
    location:
      address.city || booking.location || carObj.location || "Pickup location",
    price: Number(booking.amount || booking.price || booking.total || 0),
    status:
      booking.status ||
      (booking.paymentStatus === "paid" ? "active" : "") ||
      (booking.paymentStatus === "pending" ? "pending" : "") ||
      "pending",
    bookingDate:
      booking.bookingDate ||
      booking.createdAt ||
      booking.updatedAt ||
      Date.now(),
    paymentMethod: booking.paymentMethod || booking.payment?.method || "",
    paymentId:
      booking.paymentIntentId || booking.paymentId || booking.sessionId || "",
    raw: booking,
  };

  try {
    const now = new Date();
    const _return = new Date(normalized.dates.return);
    if (normalized.status === "active" || normalized.status === "pending") {
      normalized.status = _return > now ? "upcoming" : "completed";
    }
  } catch {
    normalized.status = normalized.status || "upcoming";
  }

  return normalized;
};

// ---------- Components ----------
const FilterButton = ({ filterKey, currentFilter, icon, label, onClick }) => (
  <button
    type="button"
    onClick={() => onClick(filterKey)}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentFilter === filterKey
      ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/20"
      : "bg-card text-muted-foreground hover:bg-muted hover:text-primary border border-border"
      }`}
  >
    {icon && <span className="w-4 h-4">{icon}</span>}
    {label}
  </button>
);

const StatusBadge = ({ status }) => {
  const map = {
    completed: {
      text: "Completed",
      className: "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-500/30",
      icon: <CheckCircle className="w-3 h-3" />,
    },
    upcoming: {
      text: "Upcoming",
      className: "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30",
      icon: <Clock className="w-3 h-3" />
    },
    cancelled: {
      text: "Cancelled",
      className: "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30",
      icon: <XCircle className="w-3 h-3" />,
    },
    default: {
      text: "Unknown",
      className: "bg-gray-100 dark:bg-gray-500/20 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-500/30",
      icon: <AlertCircle className="w-3 h-3" />
    },
  };
  const { text, className, icon } = map[status] || map.default;
  return (
    <div className={`px-2 py-1 rounded-md border flex items-center gap-1.5 text-xs font-semibold ${className}`}>
      {icon}
      <span>{text}</span>
    </div>
  );
};

const BookingCard = ({ booking, onViewDetails }) => {
  const days = daysBetween(booking.dates.pickup, booking.dates.return);

  return (
    <div className="bg-card backdrop-blur-sm border border-border rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 group">
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-60" />
        <img
          src={booking.car.image}
          alt={booking.car.make}
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
          onError={(e) => { e.target.src = "https://via.placeholder.com/800x450.png?text=No+Image"; }}
        />
        <div className="absolute top-3 right-3 z-20">
          <StatusBadge status={booking.status} />
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{booking.car.make}</h3>
            <p className="text-sm text-muted-foreground">
              {booking.car.category} • {booking.car.year}
            </p>
          </div>
          <div className="text-right">
            <p className="text-primary font-bold">{formatPrice(booking.price)}</p>
            <p className="text-xs text-muted-foreground">
              for {days} {days > 1 ? "days" : "day"}
            </p>
          </div>
        </div>

        <div className="space-y-3 mb-6 bg-muted/50 p-3 rounded-xl border border-border">
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Dates</p>
              <p className="text-sm text-foreground">
                {formatDate(booking.dates.pickup)} - {formatDate(booking.dates.return)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Pickup Location</p>
              <p className="text-sm text-foreground truncate max-w-[200px]">{booking.location}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onViewDetails(booking)}
            className="flex-1 py-2 rounded-lg bg-muted hover:bg-muted/80 text-foreground text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Receipt className="w-4 h-4 text-muted-foreground" /> Details
          </button>
          <Link
            to="/cars"
            className="flex-1 py-2 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            {booking.status === "upcoming" ? "Modify" : "Book Again"}
          </Link>
        </div>
      </div>
    </div>
  );
};

const BookingModal = ({ booking, onClose, onCancel }) => {
  const days = daysBetween(booking.dates.pickup, booking.dates.return);
  const pricePerDay = days > 0 ? booking.price / days : booking.price;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-background border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
        {/* Modal Header */}
        <div className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Receipt className="text-primary w-5 h-5" /> Booking Details
          </h2>
          <div className="flex items-center gap-3">
            {booking.status === "upcoming" && (
              <button
                type="button"
                onClick={() => onCancel(booking.id)}
                className="px-4 py-2 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg hover:bg-destructive/20 text-sm font-medium transition-colors"
              >
                Cancel Booking
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-muted rounded-full text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Car Info */}
          <div className="space-y-6">
            <div className="relative rounded-xl overflow-hidden border border-border aspect-video">
              <img
                src={booking.car.image}
                alt={booking.car.make}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = "https://via.placeholder.com/800x450.png?text=No+Image"; }}
              />
              <div className="absolute top-3 right-3">
                <StatusBadge status={booking.status} />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-foreground mb-2">{booking.car.make}</h3>
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground border border-border">{booking.car.category}</span>
                <span className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground border border-border">{booking.car.year}</span>
                <span className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground border border-border">{booking.car.seats} seats</span>
                <span className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground border border-border">{booking.car.transmission}</span>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between p-3 bg-muted/50 rounded-lg border border-border">
                  <span className="text-muted-foreground text-sm">Price per day</span>
                  <span className="text-foreground font-medium">{formatPrice(pricePerDay)}</span>
                </div>
                <div className="flex justify-between p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <span className="text-primary text-sm">Total Price</span>
                  <span className="text-primary font-bold text-lg">{formatPrice(booking.price)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Booking Details */}
          <div className="space-y-8">
            <div>
              <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Itinerary</h4>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-primary">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Pick-up</p>
                    <p className="text-foreground font-medium">{formatDate(booking.dates.pickup)}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-primary">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Return</p>
                    <p className="text-foreground font-medium">{formatDate(booking.dates.return)}</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-primary">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-foreground font-medium">{days} Days</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0 text-primary">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-foreground font-medium">{booking.location}</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Customer & Payment</h4>
              <div className="space-y-4">
                <div className="flex gap-4 items-center">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-foreground text-sm font-medium">{booking.user.name}</p>
                    <p className="text-muted-foreground text-xs">{booking.user.email}</p>
                  </div>
                </div>
                <div className="flex gap-4 items-center">
                  <CreditCard className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-foreground text-sm font-medium">Payment via {booking.paymentMethod || "Card"}</p>
                    <p className="text-muted-foreground text-xs">ID: {booking.paymentId || "—"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border flex justify-end gap-3 bg-muted/30">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
          >
            Close
          </button>
          <Link
            to="/cars"
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold hover:from-orange-500 hover:to-amber-500 transition-all flex items-center"
          >
            Book Again <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
};

// ---------- Main page ----------
const StatsCard = ({ value, label, color }) => (
  <div className="bg-card backdrop-blur-sm border border-border p-6 rounded-2xl flex flex-col items-center justify-center text-center shadow-lg shadow-gray-200/50 dark:shadow-none">
    <div className={`text-4xl font-extrabold mb-1 ${color}`}>{value}</div>
    <p className="text-muted-foreground text-sm font-medium">{label}</p>
  </div>
);

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  const isMounted = useRef(true);
  useEffect(() => () => (isMounted.current = false), []);

  const fetchBookings = useCallback(async () => {
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      const response = await axios.get(`${API_BASE}/api/bookings/mybooking`, {
        headers,
        signal: controller.signal,
      });

      const rawData = Array.isArray(response.data)
        ? response.data
        : response.data?.data ||
        response.data?.bookings ||
        response.data?.rows ||
        response.data ||
        [];

      const normalized = (Array.isArray(rawData) ? rawData : []).map(
        normalizeBooking
      );

      if (!isMounted.current) return;
      setBookings(normalized);
      setLoading(false);
    } catch (err) {
      if (!isMounted.current) return;
      if (err?.name === "CanceledError" || err?.message === "canceled") {
        setError("Request cancelled / timed out");
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Failed to load bookings"
        );
      }
      setLoading(false);
    } finally {
      clearTimeout(timeoutId);
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const cancelBooking = useCallback(
    async (bookingId) => {
      if (!window.confirm("Are you sure you want to cancel this booking?"))
        return;
      try {
        const token = localStorage.getItem("token");
        const headers = {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        };
        const response = await axios.patch(
          `${API_BASE}/api/bookings/${bookingId}/status`,
          { status: "cancelled" },
          { headers }
        );

        const updated = normalizeBooking(
          response.data ||
          response.data?.data || { _id: bookingId, status: "cancelled" }
        );
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? updated : b))
        );
        if (selectedBooking?.id === bookingId) setSelectedBooking(updated);
      } catch (err) {
        alert(
          err.response?.data?.message ||
          err.message ||
          "Failed to cancel booking"
        );
      }
    },
    [selectedBooking]
  );

  const filteredBookings = useMemo(
    () =>
      filter === "all" ? bookings : bookings.filter((b) => b.status === filter),
    [bookings, filter]
  );

  const filterButtons = [
    { key: "all", label: "All Bookings", icon: <Filter className="w-4 h-4" /> },
    { key: "upcoming", label: "Upcoming", icon: <Clock className="w-4 h-4" /> },
    { key: "completed", label: "Completed", icon: <CheckCircle className="w-4 h-4" /> },
    { key: "cancelled", label: "Cancelled", icon: <XCircle className="w-4 h-4" /> },
  ];

  const openDetails = (b) => {
    setSelectedBooking(b);
    setShowModal(true);
  };
  const closeModal = () => {
    setSelectedBooking(null);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-background pt-24 px-4 sm:px-6 lg:px-8 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
            My <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Bookings</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            View and manage all your current and past car rental trips.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {filterButtons.map((btn) => (
            <FilterButton
              key={btn.key}
              filterKey={btn.key}
              currentFilter={filter}
              icon={btn.icon}
              label={btn.label}
              onClick={setFilter}
            />
          ))}
        </div>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center max-w-lg mx-auto">
            <p className="text-destructive mb-4">{error}</p>
            <button
              type="button"
              onClick={fetchBookings}
              className="px-6 py-2 bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 transition-colors font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredBookings.length === 0 && (
          <div className="text-center py-20 bg-card rounded-3xl border border-border max-w-xl mx-auto shadow-xl">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Car className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No bookings found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-8">
              {filter === "all"
                ? "You haven't made any bookings yet. Browse our collection to get started!"
                : `You don't have any ${filter} bookings.`}
            </p>
            <Link to="/cars" className="inline-flex items-center px-6 py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold hover:shadow-lg hover:shadow-orange-500/20 transition-all">
              <Car className="w-4 h-4 mr-2" /> Browse Fleet
            </Link>
          </div>
        )}

        {!loading && !error && filteredBookings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onViewDetails={openDetails}
              />
            ))}
          </div>
        )}

        <div className="mt-16 pt-8 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard
            value={bookings.length}
            label="Total Bookings"
            color="text-orange-600"
          />
          <StatsCard
            value={bookings.filter((b) => b.status === "completed").length}
            label="Completed Trips"
            color="text-green-600"
          />
          <StatsCard
            value={bookings.filter((b) => b.status === "upcoming").length}
            label="Upcoming Trips"
            color="text-blue-600"
          />
        </div>
      </div>

      {showModal && selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={closeModal}
          onCancel={cancelBooking}
        />
      )}
    </div>
  );
};

export default MyBookings;
