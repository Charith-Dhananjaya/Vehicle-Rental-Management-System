// src/pages/CarDetailPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  Users,
  Fuel,
  Gauge,
  CheckCircle,
  Calendar,
  Phone,
  Mail,
  User,
  ArrowLeft,
  CreditCard,
  MapPin,
  Building,
  Globe,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Star
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import carsData from "../CarPage/carsData";

const API_BASE = "http://localhost:5000";
const api = axios.create({
  baseURL: API_BASE,
  headers: { Accept: "application/json" },
});

const todayISO = () => new Date().toISOString().split("T")[0];

const buildImageSrc = (image) => {
  if (!image) return `${API_BASE}/uploads/default-car.png`;
  if (Array.isArray(image)) image = image[0];
  if (!image || typeof image !== "string")
    return `${API_BASE}/uploads/default-car.png`;
  const t = image.trim();
  if (!t) return `${API_BASE}/uploads/default-car.png`;
  if (t.startsWith("http://") || t.startsWith("https://")) return t;
  if (t.startsWith("/")) return `${API_BASE}${t}`;
  return `${API_BASE}/uploads/${t}`;
};

const handleImageError = (
  e,
  fallback = `${API_BASE}/uploads/default-car.png`
) => {
  const img = e?.target;
  if (!img) return;
  img.onerror = null;
  img.src = fallback;
  img.onerror = () => {
    img.onerror = null;
    img.src = "https://via.placeholder.com/800x500.png?text=No+Image";
  };
  img.alt = img.alt || "Image not available";
  img.style.objectFit = img.style.objectFit || "cover";
};

const calculateDays = (from, to) => {
  if (!from || !to) return 1;
  const days = Math.ceil(
    (new Date(to) - new Date(from)) / (1000 * 60 * 60 * 24)
  );
  return Math.max(1, days);
};

const CarDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [car, setCar] = useState(() => location.state?.car || null);
  const [loadingCar, setLoadingCar] = useState(false);
  const [carError, setCarError] = useState("");
  const [currentImage, setCurrentImage] = useState(0);
  const [formData, setFormData] = useState({
    pickupDate: "",
    returnDate: "",
    pickupLocation: "",
    name: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    zipCode: "",
  });
  const [activeField, setActiveField] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fetchControllerRef = useRef(null);
  const submitControllerRef = useRef(null);
  const [today, setToday] = useState(todayISO());

  useEffect(() => setToday(todayISO()), []);

  useEffect(() => {
    if (car) {
      setCurrentImage(0);
      return;
    }

    const local = carsData.find((c) => String(c.id) === String(id));
    if (local) {
      setCar(local);
      setCurrentImage(0);
      return;
    }

    const controller = new AbortController();
    fetchControllerRef.current = controller;
    (async () => {
      setLoadingCar(true);
      setCarError("");
      try {
        const res = await api.get(`/api/cars/${id}`, {
          signal: controller.signal,
        });
        const payload = res.data?.data ?? res.data ?? null;
        if (payload) setCar(payload);
        else setCarError("Car not found.");
      } catch (err) {
        const canceled =
          err?.code === "ERR_CANCELED" ||
          err?.name === "CanceledError" ||
          err?.message === "canceled";
        if (!canceled) {
          console.error("Failed to fetch car:", err);
          setCarError(
            err?.response?.data?.message || err.message || "Failed to load car"
          );
        }
      } finally {
        setLoadingCar(false);
      }
    })();

    return () => {
      try {
        controller.abort();
      } catch {
        // ignore
      }
      fetchControllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!car && loadingCar)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  if (!car && carError)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center max-w-lg mx-auto">
          <p className="text-destructive mb-4">{carError}</p>
          <button
            onClick={() => navigate('/cars')}
            className="px-6 py-2 bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 transition-colors font-medium"
          >
            Back to Cars
          </button>
        </div>
      </div>
    );
  if (!car) return null;

  const carImages = [
    ...(Array.isArray(car.images) ? car.images : []),
    ...(car.image ? (Array.isArray(car.image) ? car.image : [car.image]) : []),
  ].filter(Boolean);

  const price = Number(car.price ?? car.dailyRate ?? 0) || 0;
  const days = calculateDays(formData.pickupDate, formData.returnDate);
  const calculateTotal = () => days * price;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.pickupDate || !formData.returnDate) {
      toast.error("Please select pickup and return dates.");
      return;
    }
    if (new Date(formData.returnDate) < new Date(formData.pickupDate)) {
      toast.error("Return date must be the same or after pickup date.");
      return;
    }

    setSubmitting(true);
    if (submitControllerRef.current) {
      try {
        submitControllerRef.current.abort();
      } catch {
        // ignore
      }
    }
    const controller = new AbortController();
    submitControllerRef.current = controller;

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const userId = user?.id;
      const token = localStorage.getItem("token");
      const payload = {
        userId,
        customer: formData.name,
        email: formData.email,
        phone: formData.phone,
        car: {
          id: car._id ?? car.id ?? null,
          name: car.name ?? `${car.make ?? ""} ${car.model ?? ""}`.trim(),
        },
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        amount: calculateTotal(),
        details: { pickupLocation: formData.pickupLocation },
        address: {
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        carImage: car.image
          ? buildImageSrc(Array.isArray(car.image) ? car.image[0] : car.image)
          : undefined,
      };
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await api.post(
        `/api/payments/create-checkout-session`,
        payload,
        {
          headers,
          signal: controller.signal,
        }
      );

      if (res?.data?.url) {
        toast.success("Redirecting to payment...", {
          position: "top-right",
          autoClose: 1200,
        });
        window.location.href = res.data.url;
        return;
      }

      toast.success(
        "Booking created. Please complete payment from bookings page.",
        { position: "top-right", autoClose: 2000 }
      );
      setFormData({
        pickupDate: "",
        returnDate: "",
        pickupLocation: "",
        name: "",
        email: "",
        phone: "",
        city: "",
        state: "",
        zipCode: "",
      });
      navigate("/bookings");
    } catch (err) {
      const canceled =
        err?.code === "ERR_CANCELED" ||
        err?.name === "CanceledError" ||
        err?.message === "canceled";
      if (canceled) return;
      console.error("Booking error:", err);
      const serverMessage =
        err?.response?.data?.message ||
        err?.response?.data ||
        err.message ||
        "Booking failed";
      toast.error(String(serverMessage));
    } finally {
      setSubmitting(false);
    }
  };

  const transmissionLabel = car.transmission
    ? String(car.transmission).toLowerCase()
    : "standard";

  const renderInput = (name, type, placeholder, icon, label, min = null) => (
    <div className="flex flex-col space-y-1.5">
      <label className="text-sm font-medium text-muted-foreground ml-1">{label}</label>
      <div className={`relative group transition-all duration-300 ${activeField === name ? "scale-[1.01]" : ""}`}>
        <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${activeField === name ? "text-primary" : "text-muted-foreground"}`}>
          {icon}
        </div>
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={formData[name]}
          onChange={handleInputChange}
          onFocus={() => setActiveField(name)}
          onBlur={() => setActiveField(null)}
          min={min}
          required
          className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all duration-300 ${activeField === name
            ? "border-primary/50 ring-primary/20 bg-background"
            : "border-border hover:border-sidebar-foreground/20 hover:bg-background"
            }`}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background pt-24 px-4 sm:px-6 lg:px-8 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <ToastContainer theme="colored" position="bottom-right" />

        <button
          onClick={() => navigate(-1)}
          className="group mb-8 flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <div className="p-2 rounded-full bg-card group-hover:bg-muted border border-border transition-all group-hover:-translate-x-1 shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </div>
          <span className="font-medium">Back to Fleet</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Car Info */}
          <div className="space-y-8 animate-in slide-in-from-left duration-500">
            {/* Image Carousel */}
            <div className="relative rounded-3xl overflow-hidden border border-border bg-muted aspect-video group shadow-xl">
              <img
                src={buildImageSrc(carImages[currentImage] ?? car.image)}
                alt={car.name}
                className="w-full h-full object-cover transition-transform duration-700"
                onError={(e) => handleImageError(e)}
              />

              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent opacity-80" />

              {(carImages.length > 0 || (car.image && car.image !== "")) && (
                <>
                  <button
                    onClick={() => setCurrentImage(prev => prev === 0 ? (carImages.length || 1) - 1 : prev - 1)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => setCurrentImage(prev => prev === (carImages.length || 1) - 1 ? 0 : prev + 1)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>

                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                    {(carImages.length > 0 ? carImages : [car.image]).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImage(idx)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentImage ? "w-8 bg-primary" : "bg-white/50 hover:bg-white/80"
                          }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-2 tracking-tight">{car.make} <span className="text-primary">{car.model}</span></h1>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-muted rounded-lg text-sm font-medium text-muted-foreground border border-border">{car.category}</span>
                    <span className="px-3 py-1 bg-muted rounded-lg text-sm font-medium text-muted-foreground border border-border">{car.year}</span>
                  </div>
                </div>
                <div className="text-right bg-card p-4 rounded-2xl border border-border shadow-sm">
                  <p className="text-lg font-medium text-muted-foreground">Daily Rate</p>
                  <p className="text-3xl font-bold text-foreground flex items-center justify-end gap-1">
                    <span className="text-primary">$</span>{price}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { Icon: Users, label: "Seats", value: car.seats ?? "—", color: "text-blue-500" },
                  { Icon: Fuel, label: "Fuel", value: car.fuel ?? car.fuelType ?? "—", color: "text-red-500" },
                  { Icon: Gauge, label: "Mileage", value: car.mileage ? `${car.mileage}km` : "—", color: "text-green-500" },
                  { Icon: CheckCircle, label: "Transmission", value: transmissionLabel, color: "text-amber-500" },
                ].map((spec, i) => (
                  <div key={i} className="bg-card border border-border p-4 rounded-2xl hover:border-primary/30 transition-all cursor-default group shadow-sm">
                    <spec.Icon className={`w-6 h-6 ${spec.color} mb-3 group-hover:scale-110 transition-transform`} />
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{spec.label}</p>
                    <p className="text-foreground font-semibold text-lg">{spec.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <ShieldCheck className="text-primary" /> About this vehicle
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {car.description ?? `Experience luxury in the ${car.name}. With its ${transmissionLabel} transmission and seating for ${car.seats ?? "—"}, every journey is exceptional. This car combines performance and comfort for an unforgettable drive.`}
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    "Free cancellation", "24/7 Roadside assistance",
                    "Unlimited mileage", "Collision damage waiver"
                  ].map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Star className="w-4 h-4 text-primary fill-primary/20" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Booking Form */}
          <div className="lg:sticky lg:top-24 h-fit animate-in slide-in-from-right duration-500">
            <div className="bg-card/80 backdrop-blur-md rounded-3xl border border-border p-6 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />

              <div className="mb-8 relative z-10">
                <h2 className="text-3xl font-bold text-foreground mb-1">Reserve Your Drive</h2>
                <p className="text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-500" /> Secure checkout powered by Stripe
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                  {renderInput("pickupDate", "date", "", <Calendar className="w-5 h-5" />, "Pickup Date", today)}
                  {renderInput("returnDate", "date", "", <Calendar className="w-5 h-5" />, "Return Date", formData.pickupDate || today)}
                </div>

                {renderInput("pickupLocation", "text", "Enter pickup location", <MapPin className="w-5 h-5" />, "Pickup Location")}

                <div className="h-px bg-border my-6" />

                <h3 className="text-lg font-semibold text-foreground mb-4">Driver Details</h3>

                {renderInput("name", "text", "Full Name", <User className="w-5 h-5" />, "Full Name")}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderInput("email", "email", "Email Address", <Mail className="w-5 h-5" />, "Email")}
                  {renderInput("phone", "tel", "Phone Number", <Phone className="w-5 h-5" />, "Phone")}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {renderInput("city", "text", "City", <Building className="w-5 h-5" />, "City")}
                  {renderInput("state", "text", "State", <Globe className="w-5 h-5" />, "State")}
                  {renderInput("zipCode", "text", "ZIP Code", <MapPin className="w-5 h-5" />, "ZIP Code")}
                </div>

                <div className="bg-muted/50 rounded-xl p-4 border border-border space-y-3">
                  <div className="flex justify-between text-muted-foreground text-sm">
                    <span>Rate/day</span>
                    <span>${price}</span>
                  </div>
                  {formData.pickupDate && formData.returnDate && (
                    <div className="flex justify-between text-muted-foreground text-sm">
                      <span>Duration</span>
                      <span>{days} Days</span>
                    </div>
                  )}
                  <div className="h-px bg-border" />
                  <div className="flex justify-between items-center">
                    <span className="text-foreground font-medium">Total</span>
                    <span className="text-2xl font-bold text-primary">${calculateTotal()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-lg shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-6 h-6" />
                      Confirm Booking
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-muted-foreground">
                  By clicking above, you agree to our terms of service and cancellation policy.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetailPage;
