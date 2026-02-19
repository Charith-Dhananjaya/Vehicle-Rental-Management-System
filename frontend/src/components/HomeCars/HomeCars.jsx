// src/components/HomeCars/HomeCars.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Users, Fuel, Gauge, CheckCircle, Zap } from "lucide-react";
import axios from "axios";


const HomeCars = () => {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const base = "http://localhost:5000";
  const api = axios.create({
    baseURL: base,
    headers: { Accept: "application/json" },
  });
  const limit = 6;
  const fallbackImage = `${base}/uploads/default-car.png`;

  useEffect(() => {
    fetchCars();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const fetchCars = async () => {
    setLoading(true);
    setError("");
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await api.get("/api/cars", {
        params: { limit },
        signal: ctrl.signal,
      });
      setCars(res.data?.data || []);
    } catch (err) {
      if (!axios.isCancel(err)) {
        console.error("Error fetching cars:", err);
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
    const t = image.trim().replace(/\\/g, "/");
    if (!t) return "";
    if (t.startsWith("http://") || t.startsWith("https://")) return t;

    // Remove 'uploads/' prefix if present
    const cleanPath = t.replace(/^uploads\//, "").replace(/^\/+/, "");
    return `${base}/uploads/${cleanPath}`;
  };

  const handleBook = (car) => {
    navigate(`/cars/${car._id || car.id}`, { state: { car } });
  };

  return (
    <div className="py-20 bg-muted/50 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="relative max-w-7xl mx-auto text-center mb-16">
        <div className="inline-flex items-center px-3 py-1 rounded-full border border-primary/20 bg-primary/10 backdrop-blur-md mb-4">
          <Zap className="w-4 h-4 text-primary mr-2" />
          <span className="text-primary text-sm font-medium">Premium Fleet Selection</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
          Luxury Car <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Collection</span>
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover premium vehicles with exceptional performance and comfort for your next journey.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading && Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-card rounded-2xl h-96 animate-pulse border border-border"></div>
        ))}

        {!loading && !error && cars.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground py-10">No cars available.</div>
        )}

        {cars.map((car, idx) => {
          const imageSrc = buildImageSrc(car.image) || fallbackImage;
          return (
            <div
              key={car._id || idx}
              className="group relative bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-xl hover:shadow-primary/10"
            >
              <div className="relative h-56 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 opacity-60" />
                <img
                  src={imageSrc}
                  alt={car.make}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-out"
                  onError={(e) => { e.target.src = fallbackImage; }}
                />
                <div className="absolute top-4 right-4 z-20">
                  <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-bold rounded-full border border-white/10">
                    {car.category || "Sedan"}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 z-20">
                  <h3 className="text-xl font-bold text-white mb-1">{car.make} {car.model}</h3>
                  <p className="text-orange-400 font-bold">₹{car.dailyRate}/day</p>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Users className="w-4 h-4 mr-2 text-primary" />
                    {car.seats} Seats
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Fuel className="w-4 h-4 mr-2 text-primary" />
                    {car.fuelType}
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <CheckCircle className="w-4 h-4 mr-2 text-primary" />
                    {car.transmission}
                  </div>
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Gauge className="w-4 h-4 mr-2 text-primary" />
                    {car.mileage}km
                  </div>
                </div>

                <button
                  onClick={() => handleBook(car)}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg hover:shadow-primary/25 flex items-center justify-center transition-all bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500"
                >
                  Book Now
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center mt-12">
        <button
          onClick={() => navigate('/cars')}
          className="px-8 py-3 rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-all font-medium"
        >
          View Full Fleet
        </button>
      </div>
    </div>
  );
};

export default HomeCars;
