// src/components/admin/AddCarPage.jsx
import React, { useState, useRef, useCallback } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../../context/ThemeContext";
import { Upload, CheckCircle, AlertCircle, Calendar, DollarSign, Fuel, Gauge, Settings, Type, Car } from "lucide-react";

const baseURL = "http://localhost:5000";
const api = axios.create({ baseURL });

// Add interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AddCarPage = () => {
  const { theme } = useTheme();

  const initialFormData = {
    carName: "",
    dailyPrice: "",
    seats: "",
    fuelType: "Petrol",
    mileage: "",
    transmission: "Automatic",
    year: "",
    model: "",
    description: "",
    category: "Sedan",
    image: null,
    imagePreview: null,
  };

  const [data, setData] = useState(initialFormData);
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) =>
      setData((prev) => ({
        ...prev,
        image: file,
        imagePreview: evt.target.result,
      }));
    reader.readAsDataURL(file);
  }, []);

  const resetForm = useCallback(() => {
    setData(initialFormData);
    if (fileRef.current) fileRef.current.value = "";
  }, [initialFormData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      const fieldMappings = {
        make: data.carName,
        dailyRate: data.dailyPrice,
        seats: data.seats,
        fuelType: data.fuelType,
        mileage: data.mileage,
        transmission: data.transmission,
        year: data.year,
        model: data.model,
        description: data.description || "",
        color: "",
        category: data.category,
      };

      Object.entries(fieldMappings).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (data.image) formData.append("image", data.image);
      else {
        toast.error("Please upload an image", { theme: theme === 'dark' ? "dark" : "colored" });
        setLoading(false);
        return;
      }

      await api.post("/api/cars", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success(`${data.carName} has been listed successfully!`, {
        theme: theme === 'dark' ? "dark" : "colored",
        icon: <CheckCircle className="text-green-500" />
      });

      resetForm();
    } catch (err) {
      console.error("Failed to submit car:", err);
      const msg = err.response?.data?.message || err.message || "Failed to list car";
      toast.error(msg, {
        theme: theme === 'dark' ? "dark" : "colored",
        icon: <AlertCircle className="text-red-500" />
      });
    } finally {
      setLoading(false);
    }
  };

  // Reusable Components moved outside

  return (
    <div className="min-h-screen bg-background pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-300">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/5 dark:bg-orange-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/5 dark:bg-amber-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-4">
            Add New <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Vehicle</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Expand your fleet by listing a new vehicle. Provide detailed specifications to attract more customers.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Specs */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-card/50 backdrop-blur-xl border border-border rounded-2xl p-6 md:p-8 shadow-sm">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Car className="w-5 h-5 text-primary" /> Vehicle Specifications
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup
                    label="Make / Car Name"
                    name="carName"
                    value={data.carName}
                    onChange={handleChange}
                    placeholder="e.g. Toyota Camry"
                    required
                    icon={Car}
                  />
                  <InputGroup
                    label="Model"
                    name="model"
                    value={data.model}
                    onChange={handleChange}
                    placeholder="e.g. XLE Hybrid"
                    required
                    icon={Type}
                  />
                  <InputGroup
                    label="Daily Rate ($)"
                    name="dailyPrice"
                    value={data.dailyPrice}
                    onChange={handleChange}
                    placeholder="45"
                    type="number"
                    required
                    min="1"
                    icon={DollarSign}
                  />
                  <InputGroup
                    label="Year"
                    name="year"
                    value={data.year}
                    onChange={handleChange}
                    placeholder="2024"
                    type="number"
                    required
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    icon={Calendar}
                  />
                  <SelectGroup
                    label="Category"
                    name="category"
                    value={data.category}
                    onChange={handleChange}
                    options={["Sedan", "SUV", "Sports", "Coupe", "Hatchback", "Luxury", "Convertible", "Van", "Truck"]}
                    required
                    icon={Car}
                  />
                  <SelectGroup
                    label="Transmission"
                    name="transmission"
                    value={data.transmission}
                    onChange={handleChange}
                    options={["Automatic", "Manual", "CVT"]}
                    required
                    icon={Settings}
                  />
                  <SelectGroup
                    label="Fuel Type"
                    name="fuelType"
                    value={data.fuelType}
                    onChange={handleChange}
                    options={["Petrol", "Diesel", "Electric", "Hybrid", "CNG"]}
                    required
                    icon={Fuel}
                  />
                  <InputGroup
                    label="Mileage (MPG/Range)"
                    name="mileage"
                    value={data.mileage}
                    onChange={handleChange}
                    placeholder="e.g. 35"
                    type="number"
                    required
                    min="0"
                    icon={Gauge}
                  />
                  <SelectGroup
                    label="Seats"
                    name="seats"
                    value={data.seats}
                    onChange={handleChange}
                    options={[2, 4, 5, 7, 8].map(n => ({ value: n, label: `${n} Seats` }))}
                    required
                    icon={Fuel} // Reusing Fuel icon as placeholder or find better one
                  />
                </div>

                <div className="mt-6">
                  <label className="text-sm font-medium text-muted-foreground block mb-2">Description</label>
                  <textarea
                    name="description"
                    value={data.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Describe the vehicle's features, condition, and any special instructions..."
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all hover:border-primary/30 resize-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Image */}
            <div className="space-y-6">
              <div className="bg-card/50 backdrop-blur-xl border border-border rounded-2xl p-6 md:p-8 shadow-sm h-full">
                <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-primary" /> Vehicle Image
                </h3>

                <div className="border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-2xl p-4 flex flex-col items-center justify-center min-h-[300px] relative group cursor-pointer bg-muted/10 h-[calc(100%-3rem)]">
                  <input
                    ref={fileRef}
                    type="file"
                    name="image"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    accept="image/*"
                  />

                  {data.imagePreview ? (
                    <div className="relative w-full h-full rounded-xl overflow-hidden">
                      <img
                        src={data.imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">Change Image</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-4 p-6">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-primary">
                        <Upload className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Click to upload</p>
                        <p className="text-sm text-muted-foreground mt-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-8">
            <button
              type="submit"
              disabled={loading}
              className="w-full max-w-md py-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" /> List Vehicle
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" theme="colored" />
    </div>
  );
};

// Reusable Components moved outside
const InputGroup = ({ label, name, value, onChange, placeholder, type = "text", icon: Icon, required = false, min, max }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-primary" />}
      {label}
    </label>
    <div className="relative">
      <input
        name={name}
        value={value}
        onChange={onChange}
        type={type}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all hover:border-primary/30"
      />
    </div>
  </div>
);

const SelectGroup = ({ label, name, value, onChange, options, icon: Icon, required = false }) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-primary" />}
      {label}
    </label>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all hover:border-primary/30 appearance-none"
      >
        {options.map((opt) => (
          <option key={opt.value || opt} value={opt.value || opt} className="bg-background text-foreground">
            {opt.label || opt}
          </option>
        ))}
      </select>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
      </div>
    </div>
  </div>
);

export default AddCarPage;
