// src/components/admin/BookingPage/BookingPage.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  FaUserFriends,
  FaGasPump,
  FaTachometerAlt,
  FaCheckCircle,
  FaCalendarAlt,
  FaPhone,
  FaEnvelope,
  FaUser,
  FaCreditCard,
  FaMapMarkerAlt,
  FaCar,
  FaEdit,
  FaChevronDown,
  FaSearch,
  FaFilter,
  FaSync,
  FaTimes,
} from "react-icons/fa";
import axios from "axios";
import { useTheme } from "../../../context/ThemeContext";

// Constants and configuration
const baseURL = "http://localhost:5000";
const api = axios.create({ baseURL, headers: { Accept: "application/json" } });

// Add interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const statusConfig = {
  active: "text-green-500 bg-green-500/10 border-green-500/20",
  pending: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
  cancelled: "text-red-500 bg-red-500/10 border-red-500/20",
  completed: "text-blue-500 bg-blue-500/10 border-blue-500/20",
};

// Utility functions
const formatDate = (s) => {
  if (!s) return "";
  const d = new Date(s);
  return isNaN(d)
    ? ""
    : `${d.getDate()}`.padStart(2, "0") +
    "/" +
    `${d.getMonth() + 1}`.padStart(2, "0") +
    "/" +
    d.getFullYear();
};

const makeImageUrl = (filename) =>
  filename ? `${baseURL}/uploads/${filename}` : "";

const normalizeDetails = (d = {}, car = {}) => ({
  seats: d.seats ?? d.numSeats ?? car.seats ?? "",
  fuel: String(d.fuelType ?? d.fuel ?? car.fuelType ?? car.fuel ?? ""),
  mileage: d.mileage ?? d.miles ?? car.mileage ?? car.miles ?? "",
  transmission: String(d.transmission ?? car.transmission ?? d.trans ?? ""),
});

const extractCarInfo = (b) => {
  const snap =
    b.carSnapshot &&
      typeof b.carSnapshot === "object" &&
      Object.keys(b.carSnapshot).length
      ? b.carSnapshot
      : null;
  const car = snap || (b.car && typeof b.car === "object" ? b.car : null);

  if (car)
    return {
      title:
        `${car.make || ""} ${car.model || ""}`.trim() ||
        car.make ||
        car.model ||
        "",
      make: car.make || "",
      model: car.model || "",
      year: car.year ?? "",
      dailyRate: car.dailyRate ?? 0,
      seats: car.seats ?? "",
      transmission: car.transmission ?? "",
      fuel: car.fuelType ?? car.fuel ?? "",
      mileage: car.mileage ?? "",
      image: car.image || b.carImage || b.image || "",
    };

  return typeof b.car === "string"
    ? { title: b.car, image: b.carImage || b.image || "" }
    : {
      title: b.carName || b.vehicle || "",
      image: b.carImage || b.image || "",
    };
};

// Reusable UI Components
const Panel = ({ title, icon, children }) => (
  <div className="bg-muted/30 border border-border rounded-xl p-5 hover:border-primary/20 transition-all duration-300">
    <h3 className="flex items-center gap-2 text-sm font-semibold text-primary mb-4 uppercase tracking-wider">
      <span className="text-lg">{icon}</span>
      {title}
    </h3>
    <div className="space-y-3">{children}</div>
  </div>
);

const Detail = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
    <div className="mt-1 text-muted-foreground">{icon}</div>
    <div className="flex-1">
      <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="text-sm font-semibold text-foreground mt-0.5">{value ?? "N/A"}</div>
    </div>
  </div>
);

const Spec = ({ icon, label, value }) => (
  <div className="bg-background/50 rounded-lg p-3 text-center border border-border">
    <div className="text-primary mb-1 flex justify-center">{icon}</div>
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="text-sm font-bold text-foreground">{value ?? "-"}</p>
  </div>
);

const StatusIndicator = ({ status, isEditing, newStatus, onStatusChange }) => {
  const normalizedStatus = status ? status.toLowerCase() : "pending";
  const statusStyles = statusConfig[normalizedStatus] || statusConfig.pending;

  return isEditing ? (
    <select
      value={newStatus}
      onChange={onStatusChange}
      onClick={(e) => e.stopPropagation()}
      className="bg-muted border border-border text-foreground text-sm px-3 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
    >
      {Object.keys(statusConfig)
        .map((opt) => (
          <option key={opt} value={opt}>
            {opt.charAt(0).toUpperCase() + opt.slice(1)}
          </option>
        ))}
    </select>
  ) : (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border capitalize ${statusStyles}`}>
      <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
      {normalizedStatus}
    </span>
  );
};

// Main Card Component
const BookingCard = ({
  booking,
  isExpanded,
  isEditing,
  newStatus,
  onToggleDetails,
  onEditStatus,
  onStatusChange,
  onSaveStatus,
  onCancelEdit,
}) => (
  <div className={`
    group rounded-2xl border transition-all duration-300
    ${isExpanded
      ? "bg-card border-primary/30 shadow-lg shadow-primary/5"
      : "bg-card/50 border-border hover:border-primary/20 hover:shadow-md"
    }
  `}>
    <div className="p-5 cursor-pointer" onClick={onToggleDetails}>
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">

        {/* Header Section */}
        <div className="flex items-center gap-4 min-w-[200px]">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
            <FaCalendarAlt className="text-xl" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-lg">{booking.customer}</h3>
            <p className="text-sm text-muted-foreground">{booking.email}</p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full lg:w-auto">
          <div className="text-center md:text-left">
            <div className="text-xs text-muted-foreground mb-1">Vehicle</div>
            <div className="font-medium text-foreground">{booking.car}</div>
          </div>
          <div className="text-center md:text-left">
            <div className="text-xs text-muted-foreground mb-1">Pickup Date</div>
            <div className="font-medium text-foreground">{formatDate(booking.pickupDate)}</div>
          </div>
          <div className="text-center md:text-left">
            <div className="text-xs text-muted-foreground mb-1">Total</div>
            <div className="font-bold text-primary">${booking.amount}</div>
          </div>
          <div className="text-center md:text-left flex flex-col items-center md:items-start">
            <div className="text-xs text-muted-foreground mb-1">Status</div>
            <StatusIndicator
              status={booking.status}
              isEditing={isEditing}
              newStatus={newStatus}
              onStatusChange={onStatusChange}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end border-t lg:border-t-0 border-border/50 pt-4 lg:pt-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground lg:hidden">
            <span>{isExpanded ? "Hide Details" : "Tap for details"}</span>
          </div>

          <div className="flex gap-2 ml-auto" onClick={(e) => e.stopPropagation()}>
            {isEditing ? (
              <>
                <button
                  onClick={onSaveStatus}
                  className="px-4 py-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition-colors shadow-sm"
                >
                  Save
                </button>
                <button
                  onClick={onCancelEdit}
                  className="px-4 py-1.5 rounded-lg bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium transition-colors shadow-sm"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={onEditStatus}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 text-sm font-medium transition-colors"
                title="Edit status"
              >
                <FaEdit /> Edit Status
              </button>
            )}
          </div>

          <div className={`hidden lg:block p-1.5 rounded-full bg-muted text-muted-foreground transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}>
            <FaChevronDown />
          </div>
        </div>
      </div>
    </div>

    {/* Expanded Details */}
    {isExpanded && (
      <div className="border-t border-border/50 px-5 py-6 bg-muted/5 rounded-b-2xl animate-in slide-in-from-top-2 duration-200">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <Panel title="Customer Details" icon={<FaUser />}>
            <Detail icon={<FaUser />} label="Full Name" value={booking.customer} />
            <Detail icon={<FaEnvelope />} label="Email" value={booking.email} />
            <Detail icon={<FaPhone />} label="Phone" value={booking.phone} />
          </Panel>

          <Panel title="Booking Details" icon={<FaCalendarAlt />}>
            <Detail icon={<FaCalendarAlt />} label="Pickup Date" value={formatDate(booking.pickupDate)} />
            <Detail icon={<FaCalendarAlt />} label="Return Date" value={formatDate(booking.returnDate)} />
            <Detail icon={<FaCreditCard />} label="Total Amount" value={`$${booking.amount}`} />
          </Panel>

          <Panel title="Address Details" icon={<FaMapMarkerAlt />}>
            <div className="text-sm text-foreground">
              <p className="font-medium">{booking.address.street}</p>
              <p>{booking.address.city}, {booking.address.state} {booking.address.zipCode}</p>
            </div>
          </Panel>

          <Panel title="Vehicle Details" icon={<FaCar />}>
            <div className="flex items-center mb-4 gap-3 bg-background rounded-xl p-2 border border-border">
              <div className="w-16 h-12 rounded-lg overflow-hidden bg-muted">
                <img
                  src={makeImageUrl(booking.carImage)}
                  alt={booking.car}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = "https://placehold.co/100x60?text=Car"; }}
                />
              </div>
              <span className="font-bold text-sm text-foreground">{booking.car}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Spec icon={<FaUserFriends />} label="Seats" value={booking.details.seats} />
              <Spec icon={<FaGasPump />} label="Fuel" value={booking.details.fuel} />
              <Spec icon={<FaTachometerAlt />} label="Mileage" value={booking.details.mileage} />
              <Spec icon={<FaCheckCircle />} label="Type" value={booking.details.transmission} />
            </div>
          </Panel>
        </div>
      </div>
    )}
  </div>
);

const SearchFilterBar = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  totalBookings,
}) => (
  <div className="bg-card/30 backdrop-blur-md border border-border rounded-2xl p-6 mb-8 shadow-sm">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground ml-1">Search Bookings</label>
        <div className="relative group">
          <input
            type="text"
            placeholder="Customer, car, or email..."
            value={searchTerm}
            onChange={onSearchChange}
            className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          />
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground ml-1">Filter by Status</label>
        <div className="relative group">
          <select
            value={statusFilter}
            onChange={onStatusChange}
            className="w-full bg-muted/50 border border-border rounded-xl pl-4 pr-10 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            {Object.keys(statusConfig).map((opt) => (
              <option key={opt} value={opt}>
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
            <FaFilter />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/10 border border-orange-500/10 rounded-xl p-3 flex items-center justify-between shadow-sm">
        <span className="text-sm font-medium text-muted-foreground">Total Bookings</span>
        <span className="text-2xl font-bold text-primary">{totalBookings}</span>
      </div>
    </div>
  </div>
);

const NoBookingsView = ({ onResetFilters }) => (
  <div className="text-center py-20 px-4">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
      <FaSearch className="w-10 h-10 text-muted-foreground/50" />
    </div>
    <h3 className="text-xl font-bold text-foreground mb-2">No bookings found</h3>
    <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
      We couldn't find any bookings matching your current filters. Try changing your search terms.
    </p>
    <button
      onClick={onResetFilters}
      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
    >
      <FaSync /> Reset Filters
    </button>
  </div>
);

const BookingPage = () => {
  const [bookings, setBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedBooking, setExpandedBooking] = useState(null);
  const [editingStatus, setEditingStatus] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const { theme } = useTheme();

  const fetchBookings = useCallback(async () => {
    try {
      const res = await api.get("/api/bookings?limit=200");
      const raw = Array.isArray(res.data)
        ? res.data
        : res.data.data || res.data.bookings || [];
      const mapped = raw.map((b, i) => {
        const id = b._id || b.id || `local-${i + 1}`;
        const carInfo = extractCarInfo(b);
        const details = normalizeDetails(b.details || {}, carInfo);
        return {
          id,
          _id: b._id || b.id || null,
          customer: b.customer || b.customerName || "",
          email: b.email || "",
          phone: b.phone || "",
          car: carInfo.title || "",
          carImage: carInfo.image || "",
          pickupDate: b.pickupDate || b.pickup || b.startDate || "",
          returnDate: b.returnDate || b.return || b.endDate || "",
          bookingDate: b.bookingDate || b.createdAt || "",
          status: (b.status || "pending").toString(),
          amount: b.amount ?? b.total ?? 0,
          details,
          address: {
            street:
              (b.address && (b.address.street || b.address.addressLine)) || "",
            city: (b.address && (b.address.city || "")) || "",
            state: (b.address && (b.address.state || "")) || "",
            zipCode:
              (b.address && (b.address.zipCode || b.address.postalCode)) || "",
          },
        };
      });
      setBookings(mapped);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      // Removed window.alert to be less intrusive
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const q = (searchTerm || "").toLowerCase().trim();
    const stringForSearch = (v) =>
      v === null || v === undefined ? "" : String(v).toLowerCase();

    return bookings.filter((b) => {
      const matchesSearch =
        !q ||
        stringForSearch(b.customer).includes(q) ||
        stringForSearch(b.car).includes(q) ||
        stringForSearch(b.email).includes(q);
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchTerm, statusFilter]);

  const updateStatus = async (id) => {
    try {
      const booking = bookings.find((b) => b.id === id || b._id === id);
      if (!booking || !booking._id) {
        setEditingStatus(null);
        setNewStatus("");
        return;
      }
      if (!newStatus) {
        return;
      }
      await api.patch(`/api/bookings/${booking._id}/status`, {
        status: newStatus,
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
      setEditingStatus(null);
      setNewStatus("");
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleToggleDetails = (id) =>
    setExpandedBooking(expandedBooking === id ? null : id);
  const handleEditStatus = (id, currentStatus) => {
    setEditingStatus(id);
    setNewStatus(currentStatus);
  };
  const handleCancelEdit = () => {
    setEditingStatus(null);
    setNewStatus("");
  };
  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[50%] h-[50%] bg-amber-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-4">
            Booking <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Dashboard</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Manage all customer bookings, track their status, and view detailed reservation information.
          </p>
        </div>

        <SearchFilterBar
          searchTerm={searchTerm}
          onSearchChange={(e) => setSearchTerm(e.target.value)}
          statusFilter={statusFilter}
          onStatusChange={(e) => setStatusFilter(e.target.value)}
          totalBookings={bookings.length}
        />

        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isExpanded={expandedBooking === booking.id}
              isEditing={editingStatus === booking.id}
              newStatus={newStatus}
              onToggleDetails={() => handleToggleDetails(booking.id)}
              onEditStatus={(e) => {
                e.stopPropagation();
                handleEditStatus(booking.id, booking.status);
              }}
              onStatusChange={(e) => setNewStatus(e.target.value)}
              onSaveStatus={(e) => {
                e.stopPropagation();
                updateStatus(booking.id);
              }}
              onCancelEdit={(e) => {
                e.stopPropagation();
                handleCancelEdit();
              }}
            />
          ))}

          {filteredBookings.length === 0 && (
            <NoBookingsView onResetFilters={handleResetFilters} />
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
