// src/pages/ManageCarPage.jsx
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  FaCar,
  FaGasPump,
  FaTachometerAlt,
  FaUsers,
  FaEdit,
  FaTrash,
  FaFilter,
  FaCog,
  FaTimes,
  FaPlus // Added missing import
} from "react-icons/fa";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../../../context/ThemeContext";

// Constants and configuration
const BASE =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";
const api = axios.create({
  baseURL: BASE,
  headers: { Accept: "application/json" },
});

// Add interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Utility functions
const makeImageUrl = (img) => {
  if (!img) return "";
  const s = String(img).trim().replace(/\\/g, "/");
  if (/^https?:\/\//i.test(s)) return s;

  // If path starts with "uploads/", remove it
  const clean = s.replace(/^uploads\//, "").replace(/^\/+/, "");
  return `${BASE}/uploads/${clean}`;
};

const sanitizeImageForBackend = (img) => {
  if (!img) return "";
  let s = String(img).trim();
  if (/^https?:\/\//i.test(s)) {
    const idx = s.lastIndexOf("/uploads/");
    s =
      idx !== -1
        ? s.slice(idx + "/uploads/".length)
        : s.slice(s.lastIndexOf("/") + 1);
  }
  return s.replace(/^\/+/, "").replace(/^uploads\//, "");
};

const buildSafeCar = (raw = {}, idx = 0) => {
  const _id = raw._id || raw.id || null;
  return {
    _id,
    id: _id || raw.id || raw.localId || `local-${idx + 1}`,
    make: raw.make || "",
    model: raw.model || "",
    year: raw.year ?? "",
    category: raw.category || "Sedan",
    seats: raw.seats ?? 4,
    transmission: raw.transmission || "Automatic",
    fuelType: raw.fuelType || raw.fuel || "Gasoline",
    mileage: raw.mileage ?? 0,
    dailyRate: raw.dailyRate ?? raw.price ?? 0,
    status: raw.status || "available",
    _rawImage: raw.image ?? raw._rawImage ?? "",
    image: raw.image
      ? makeImageUrl(raw.image)
      : raw._rawImage
        ? makeImageUrl(raw._rawImage)
        : "",
  };
};

// Sub-components
const StatCard = ({ title, value, icon: Icon }) => (
  <div className="bg-card/50 backdrop-blur-xl border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between hover:border-primary/30 transition-all">
    <div>
      <h3 className="text-sm font-medium text-muted-foreground mb-1">{title}</h3>
      <p className="text-3xl font-bold text-foreground">{value}</p>
    </div>
    <div className="p-4 rounded-xl bg-primary/10 text-primary">
      <Icon className="text-2xl" />
    </div>
  </div>
);

const CarCard = ({ car, onEdit, onDelete }) => {
  const getStatusStyle = (status) => {
    const styles = {
      available: "bg-green-500/10 text-green-500 border-green-500/20",
      rented: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
      maintenance: "bg-red-500/10 text-red-500 border-red-500/20",
    };
    return styles[status] || "bg-muted text-muted-foreground";
  };

  return (
    <div className="bg-card/50 backdrop-blur-xl border border-border rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 group">
      <div className="relative h-48 overflow-hidden bg-muted">
        <img
          src={car.image}
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => { e.target.src = "https://placehold.co/600x400?text=Car"; }}
        />
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusStyle(car.status)}`}>
            {car.status.charAt(0).toUpperCase() + car.status.slice(1)}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
          <h3 className="text-xl font-bold text-white">
            {car.make} {car.model}
          </h3>
          <p className="text-gray-300 text-sm">{car.year}</p>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-end mb-4 pb-4 border-b border-border">
          <div className="text-2xl font-bold text-primary">
            ${car.dailyRate}
            <span className="text-sm text-muted-foreground font-normal">/day</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6">
          <div className="flex items-center text-sm text-muted-foreground">
            <FaGasPump className="text-primary mr-2" />
            {car.fuelType}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <FaTachometerAlt className="text-primary mr-2" />
            {(car.mileage || 0).toLocaleString()} mi
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <FaUsers className="text-primary mr-2" />
            {car.seats} seats
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <FaCog className="text-primary mr-2" />
            {car.transmission}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onEdit(car)}
            className="flex-1 py-2.5 rounded-xl bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2"
          >
            <FaEdit /> Edit
          </button>
          <button
            onClick={() => onDelete(car._id ?? car.id)}
            className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-500 font-medium hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2"
            title="Delete Car"
          >
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  );
};

const EditModal = ({ car, onClose, onSubmit, onChange }) => {
  const { theme } = useTheme();

  const mapToBackend = (c) => {
    // Prepare base object
    const data = {
      make: c.make,
      model: c.model,
      year: Number(c.year || 0),
      category: c.category || "Sedan",
      seats: Number(c.seats || 0),
      transmission: c.transmission || "Automatic",
      fuelType: c.fuelType,
      mileage: Number(c.mileage || 0),
      dailyRate: Number(c.dailyRate || 0),
      status: c.status || "available",
    };
    // If a new file is explicitly selected, we pass it separately
    if (c.imageFile) {
      data.imageFile = c.imageFile;
    }
    return data;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!car?.make || !car?.model)
      return toast.error("Make and Model required", { theme: theme === 'dark' ? "dark" : "colored" });
    onSubmit(mapToBackend(car));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onChange({
      ...car,
      [name]: ["year", "dailyRate", "mileage", "seats"].includes(name)
        ? value === ""
          ? ""
          : Number(value)
        : value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onChange({
        ...car,
        imageFile: file,
        imagePreview: URL.createObjectURL(file)
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-background border border-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-border bg-card/50">
          <h2 className="text-2xl font-bold text-foreground">
            {car._id ? `Edit ${car.make} ${car.model}` : "Add New Car"}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
            <FaTimes className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          <form id="edit-car-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Make" name="make" type="text" options={{ required: true }} car={car} onChange={handleInputChange} />
              <InputField label="Model" name="model" type="text" options={{ required: true }} car={car} onChange={handleInputChange} />
              <InputField label="Year" name="year" type="number" options={{ required: true, min: 1900, max: 2099 }} car={car} onChange={handleInputChange} />
              <InputField label="Category" name="category" type="select" options={{ required: true, items: ["Sedan", "SUV", "Sports", "Coupe", "Hatchback", "Luxury", "Convertible"] }} car={car} onChange={handleInputChange} />
              <InputField label="Status" name="status" type="select" options={{ required: true, items: ["available", "rented", "maintenance"] }} car={car} onChange={handleInputChange} />
              <InputField label="Daily Rate ($)" name="dailyRate" type="number" options={{ required: true, min: 1, step: 0.01 }} car={car} onChange={handleInputChange} />
              <InputField label="Mileage (mi)" name="mileage" type="number" options={{ required: true, min: 0 }} car={car} onChange={handleInputChange} />
              <InputField label="Transmission" name="transmission" type="select" options={{ required: true, items: ["Automatic", "Manual", "CVT"] }} car={car} onChange={handleInputChange} />
              <InputField label="Fuel Type" name="fuelType" type="select" options={{ required: true, items: ["Petrol", "Diesel", "Hybrid", "Electric", "CNG"] }} car={car} onChange={handleInputChange} />
              <InputField label="Seats" name="seats" type="number" options={{ required: true, min: 1, max: 12 }} car={car} onChange={handleInputChange} />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-muted-foreground">Vehicle Image</label>
              <div className="flex items-center gap-4">
                <label className="cursor-pointer bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
                  Choose New Image
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
                <span className="text-xs text-muted-foreground">
                  {car.imageFile ? car.imageFile.name : "No new image selected"}
                </span>
              </div>
            </div>

            {(car.imagePreview || car.image) && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-muted-foreground mb-2">Preview</label>
                <div className="h-48 rounded-xl overflow-hidden bg-muted border border-border flex items-center justify-center relative">
                  <img
                    src={car.imagePreview || makeImageUrl(car.image)}
                    alt="preview"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="p-6 border-t border-border bg-card/50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-car-form"
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            {car._id ? "Save Changes" : "Add Car"}
          </button>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, name, type = "text", options = {}, car, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-muted-foreground mb-1.5">{label}</label>
    {type === "select" ? (
      <div className="relative">
        <select
          name={name}
          value={car[name] || ""}
          onChange={onChange}
          className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all appearance-none"
          required={options.required}
        >
          {options.items?.map((opt) => (
            <option key={opt} value={opt} className="bg-background">
              {opt}
            </option>
          ))}
        </select>
      </div>
    ) : (
      <input
        type={type}
        name={name}
        value={car[name] || ""}
        onChange={onChange}
        className="w-full bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
        required={options.required}
        min={options.min}
        max={options.max}
        step={options.step}
      />
    )}
  </div>
);

const NoCarsView = ({ onResetFilter }) => (
  <div className="text-center py-20">
    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted mb-6">
      <FaCar className="w-10 h-10 text-muted-foreground/50" />
    </div>
    <h3 className="text-xl font-bold text-foreground mb-2">No cars found</h3>
    <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
      No vehicles match your current filter criteria.
    </p>
    <button onClick={onResetFilter} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
      <FaTrash /> Show All Cars
    </button>
  </div>
);

const FilterSelect = ({ value, onChange, categories }) => (
  <div className="relative min-w-[200px]">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-card/50 backdrop-blur-xl border border-border rounded-xl px-4 py-3 pl-10 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer appearance-none"
    >
      {categories.map((c) => (
        <option key={c} value={c}>
          {c === "all" ? "All Categories" : c}
        </option>
      ))}
    </select>
    <FaFilter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" />
  </div>
);

// Main component
const ManageCarPage = () => {
  const [cars, setCars] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editingCar, setEditingCar] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const { theme } = useTheme();

  const fetchCars = useCallback(async () => {
    try {
      const res = await api.get("/api/cars?limit=100");
      const raw = Array.isArray(res.data) ? res.data : res.data.data || [];
      setCars(
        raw.map((c, i) => ({
          ...buildSafeCar(c, i),
          image: c.image ? makeImageUrl(c.image) : buildSafeCar(c, i).image,
          _rawImage: c.image ?? c._rawImage ?? "",
        }))
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to load cars", { theme: theme === 'dark' ? "dark" : "colored" });
    }
  }, [theme]);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const categories = useMemo(
    () => [
      "all",
      ...Array.from(new Set(cars.map((c) => c.category || "Sedan"))),
    ],
    [cars]
  );

  const filteredCars = useMemo(
    () =>
      cars.filter(
        (car) => categoryFilter === "all" || car.category === categoryFilter
      ),
    [cars, categoryFilter]
  );

  const handleDelete = async (identifier) => {
    const car = cars.find((c) => c._id === identifier || c.id === identifier);
    if (!car) return toast.error("Car not found", { theme: theme === 'dark' ? "dark" : "colored" });
    if (!window.confirm("Are you sure you want to delete this car?")) return;

    try {
      if (!car._id) {
        setCars((prev) => prev.filter((p) => p.id !== car.id));
        toast.success("Car removed locally", { theme: theme === 'dark' ? "dark" : "colored" });
        return;
      }
      await api.delete(`/api/cars/${car._id}`);
      toast.success("Car deleted successfullly", { theme: theme === 'dark' ? "dark" : "colored" });
      fetchCars();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to delete car", { theme: theme === 'dark' ? "dark" : "colored" });
    }
  };

  const openEdit = (car) => {
    setEditingCar({
      ...car,
      image: car._rawImage ?? car.image ?? "",
      _id: car._id ?? null,
      seats: car.seats || 4 // Ensure seats is editable
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (payload) => {
    try {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (key === "imageFile") {
          formData.append("image", value);
        } else {
          formData.append(key, value);
        }
      });

      if (!editingCar._id) {
        await api.post("/api/cars", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Car added successfully", { theme: theme === 'dark' ? "dark" : "colored" });
      } else {
        await api.put(`/api/cars/${editingCar._id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Car updated successfully", { theme: theme === 'dark' ? "dark" : "colored" });
      }
      setShowEditModal(false);
      setEditingCar(null);
      fetchCars();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to save car", { theme: theme === 'dark' ? "dark" : "colored" });
    }
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-3/4 bg-primary/5 dark:bg-primary/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-4">
            Fleet <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Management</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Monitor your entire fleet, update vehicle details, and manage availability in real-time.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex-1 w-full md:w-auto">
            <StatCard title="Total Vehicles" value={cars.length} icon={FaCar} />
          </div>
          <div className="flex-1 w-full md:w-auto flex justify-end">
            <FilterSelect
              value={categoryFilter}
              onChange={setCategoryFilter}
              categories={categories}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCars.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>

        {filteredCars.length === 0 && (
          <NoCarsView onResetFilter={() => setCategoryFilter("all")} />
        )}

        {showEditModal && editingCar && (
          <EditModal
            car={editingCar}
            onClose={() => {
              setShowEditModal(false);
              setEditingCar(null);
            }}
            onSubmit={handleEditSubmit}
            onChange={setEditingCar}
          />
        )}
      </div>

      <ToastContainer position="top-right" theme={theme === 'dark' ? 'dark' : 'colored'} />
    </div>
  );
};

export default ManageCarPage;
