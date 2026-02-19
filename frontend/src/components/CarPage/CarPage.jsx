// src/components/CarPage.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Fuel,
  Gauge,
  CheckCircle,
  Zap,
  Search,
  ArrowRight,
  Filter
} from "lucide-react";
import axios from "axios";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const daysBetween = (from, to) =>
  Math.ceil((startOfDay(to) - startOfDay(from)) / MS_PER_DAY);

const CarPage = () => {
  const navigate = useNavigate();

  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const abortControllerRef = useRef(null);
  const base = "http://localhost:5000";
  const limit = 100; // Fetch more to allow client-side filtering
  const fallbackImage = `${base}/uploads/default-car.png`;

  useEffect(() => {
    fetchCars();
    return () => {
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch (e) { }
      }
    };
  }, []);

  useEffect(() => {
    let result = cars;

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          (c.make && c.make.toLowerCase().includes(lower)) ||
          (c.model && c.model.toLowerCase().includes(lower)) ||
          (c.name && c.name.toLowerCase().includes(lower))
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter(
        (c) =>
          (c.category && c.category.toLowerCase() === categoryFilter.toLowerCase()) ||
          (c.type && c.type.toLowerCase() === categoryFilter.toLowerCase())
      );
    }

    setFilteredCars(result);
  }, [searchTerm, categoryFilter, cars]);

  const fetchCars = async () => {
    setLoading(true);
    setError("");
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch (e) { }
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await axios.get(`${base}/api/cars`, {
        params: { limit },
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      const json = res.data;
      const data = Array.isArray(json.data) ? json.data : json.data ?? json;
      setCars(data);
      setFilteredCars(data);
    } catch (err) {
      if (!axios.isCancel(err)) {
        console.error("Failed to fetch cars:", err);
        setError("Failed to load cars");
      }
    } finally {
      setLoading(false);
    }
  };

  const buildImageSrc = (image) => {
    if (!image) return "";
    if (Array.isArray(image)) image = image[0];
    if (typeof image !== "string") return "";

    const trimmed = image.trim().replace(/\\/g, "/");
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }

    // Extract filename if path contains "uploads/"
    let filename = trimmed;
    const parts = trimmed.split("/uploads/");
    if (parts.length > 1) {
      filename = parts[parts.length - 1];
    }
    // Remove leading slashes
    filename = filename.replace(/^\/+/, "");

    return `${base}/uploads/${filename}`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const opts =
        d.getFullYear() === now.getFullYear()
          ? { day: "numeric", month: "short" }
          : { day: "numeric", month: "short", year: "numeric" };
      return new Intl.DateTimeFormat("en-IN", opts).format(d);
    } catch {
      return dateStr;
    }
  };

  const plural = (n, singular, pluralForm) => {
    if (n === 1) return `1 ${singular}`;
    return `${n} ${pluralForm ?? singular + "s"}`;
  };

  const computeEffectiveAvailability = (car) => {
    const today = new Date();
    if (Array.isArray(car.bookings) && car.bookings.length) {
      const overlapping = car.bookings
        .map((b) => {
          const pickup = b.pickupDate ?? b.startDate ?? b.start ?? b.from;
          const ret = b.returnDate ?? b.endDate ?? b.end ?? b.to;
          if (!pickup || !ret) return null;
          return { pickup: new Date(pickup), return: new Date(ret), raw: b };
        })
        .filter(Boolean)
        .filter(
          (b) =>
            startOfDay(b.pickup) <= startOfDay(today) &&
            startOfDay(today) <= startOfDay(b.return)
        );

      if (overlapping.length > 0) {
        overlapping.sort((a, b) => b.return - a.return);
        return {
          state: "booked",
          until: overlapping[0].return.toISOString(),
          source: "bookings",
        };
      }
    }

    if (car.availability) {
      if (car.availability.state === "booked" && car.availability.until) {
        return {
          state: "booked",
          until: car.availability.until,
          source: "availability",
        };
      }
      if (
        car.availability.state === "available_until_reservation" &&
        Number(car.availability.daysAvailable ?? -1) === 0
      ) {
        return {
          state: "booked",
          until: car.availability.until ?? null,
          source: "availability-res-starts-today",
          nextBookingStarts: car.availability.nextBookingStarts,
        };
      }
      return { ...car.availability, source: "availability" };
    }
    return { state: "fully_available", source: "none" };
  };

  const computeAvailableMeta = (untilIso) => {
    if (!untilIso) return null;
    try {
      const until = new Date(untilIso);
      const available = new Date(until);
      available.setDate(available.getDate() + 1);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const daysUntilAvailable = daysBetween(today, available);
      return { availableIso: available.toISOString(), daysUntilAvailable };
    } catch {
      return null;
    }
  };

  const renderAvailabilityBadge = (rawAvailability, car) => {
    const effective = computeEffectiveAvailability(car);

    if (!effective) {
      return (
        <span className="px-2 py-1 text-xs rounded-md bg-green-500/20 text-green-400 border border-green-500/30">
          Available
        </span>
      );
    }

    if (effective.state === "booked") {
      if (effective.until) {
        const meta = computeAvailableMeta(effective.until);
        if (meta && meta.availableIso) {
          return (
            <div className="flex flex-col items-end">
              <span className="px-2 py-1 text-xs rounded-md bg-destructive/20 text-destructive border border-destructive/30 font-semibold">
                Booked
              </span>
              <small className="text-xs text-muted-foreground mt-1">
                Avail: {formatDate(meta.availableIso)}
              </small>
            </div>
          );
        }
        return (
          <div className="flex flex-col items-end">
            <span className="px-2 py-1 text-xs rounded-md bg-destructive/20 text-destructive border border-destructive/30 font-semibold">
              Booked
            </span>
            <small className="text-xs text-muted-foreground mt-1">
              until {formatDate(effective.until)}
            </small>
          </div>
        );
      }
      return (
        <div className="flex flex-col items-end">
          <span className="px-2 py-1 text-xs rounded-md bg-destructive/20 text-destructive border border-destructive/30 font-semibold">
            Booked
          </span>
        </div>
      );
    }

    if (effective.state === "available_until_reservation") {
      const days = Number(effective.daysAvailable ?? -1);
      if (!Number.isFinite(days) || days < 0) {
        return (
          <div className="flex flex-col items-end">
            <span className="px-2 py-1 text-xs rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold">
              Available
            </span>
            {effective.nextBookingStarts && (
              <small className="text-xs text-muted-foreground mt-1">
                Booked from {formatDate(effective.nextBookingStarts)}
              </small>
            )}
          </div>
        );
      }
      if (days === 0) {
        return (
          <div className="flex flex-col items-end">
            <span className="px-2 py-1 text-xs rounded-md bg-destructive/20 text-destructive border border-destructive/30 font-semibold">
              Booked (Starts Today)
            </span>
          </div>
        );
      }
      return (
        <div className="flex flex-col items-end">
          <span className="px-2 py-1 text-xs rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30 font-semibold">
            Available ({days} {plural(days, "day")})
          </span>
        </div>
      );
    }

    return (
      <span className="px-2 py-1 text-xs rounded-md bg-green-500/20 text-green-400 border border-green-500/30">
        Available
      </span>
    );
  };

  const isBookDisabled = (car) => {
    const effective = computeEffectiveAvailability(car);
    if (car?.status && car.status !== "available") return true;
    if (!effective) return false;
    return effective.state === "booked";
  };

  const handleBook = (car, id) => {
    const disabled = isBookDisabled(car);
    if (disabled) return;
    navigate(`/cars/${id}`, { state: { car } });
  };

  const uniqueCategories = ["All", ...new Set(cars.map(c => c.category || c.type || "Sedan"))];

  return (
    <div className="min-h-screen bg-background pt-24 px-4 sm:px-6 lg:px-8 pb-12 transition-colors duration-300">
      {/* Header & Filter Section */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
            Premium <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Fleet</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Choose from our exclusive collection of high-performance and luxury vehicles.
          </p>
        </div>

        <div className="bg-card backdrop-blur-sm p-4 rounded-2xl border border-border flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input
              type="text"
              placeholder="Search by make, model..."
              className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder-muted-foreground"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            <Filter className="text-muted-foreground w-5 h-5 mr-2 shrink-0" />
            {uniqueCategories.slice(0, 5).map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${categoryFilter === cat
                  ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Car Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading && Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="bg-card rounded-2xl h-96 animate-pulse border border-border"></div>
        ))}

        {!loading && filteredCars.length === 0 && (
          <div className="col-span-full text-center py-20">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground">No cars found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
          </div>
        )}

        {!loading && filteredCars.map((car, idx) => {
          const id = car._id ?? car.id ?? idx;
          const carName = `${car.make || ""} ${car.model || ""}`.trim() || car.name || "Unnamed";
          const imageSrc = buildImageSrc(car.image) || fallbackImage;
          const disabled = isBookDisabled(car);

          return (
            <div
              key={id}
              className="group relative bg-card backdrop-blur-sm rounded-2xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-60" />
                <img
                  src={imageSrc}
                  alt={carName}
                  onError={(e) => { e.target.src = fallbackImage; }}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute top-4 right-4 z-20">
                  {renderAvailabilityBadge(car.availability, car)}
                </div>
                <div className="absolute top-4 left-4 z-20">
                  <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-bold rounded-full border border-white/10">
                    {car.category || "Sedan"}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold text-white mb-1">{carName}</h3>
                  <p className="text-orange-400 font-bold">₹{car.dailyRate}/day</p>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Users className="w-4 h-4 mr-2 text-primary" />
                    {car.seats || 4} Seats
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Fuel className="w-4 h-4 mr-2 text-primary" />
                    {car.fuelType || "Petrol"}
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <CheckCircle className="w-4 h-4 mr-2 text-primary" />
                    {car.transmission || "Auto"}
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Gauge className="w-4 h-4 mr-2 text-primary" />
                    {car.mileage ? `${car.mileage}km` : "—"}
                  </div>
                </div>

                <button
                  onClick={() => handleBook(car, id)}
                  disabled={disabled}
                  className={`w-full py-3 rounded-xl font-bold shadow-lg flex items-center justify-center transition-all ${disabled
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-500 hover:to-amber-500 hover:shadow-primary/25'
                    }`}
                >
                  {disabled ? "Unavailable" : "Book Now"}
                  {!disabled && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CarPage;
