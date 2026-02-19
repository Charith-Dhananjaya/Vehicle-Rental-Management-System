// src/pages/SignupPage.jsx
import React, { useState } from "react";
import { User, Lock, Mail, ArrowLeft, Eye, EyeOff, ArrowRight, CheckCircle } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import logo from "../../assets/logocar.png";
import { useTheme } from "../../context/ThemeContext";

const SignupPage = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!acceptedTerms) {
      toast.error("Please accept terms & conditions", { theme: theme === 'dark' ? "dark" : "colored" });
      return;
    }

    setLoading(true);
    try {
      const base = "http://localhost:5000";
      const url = `${base}/api/auth/register`;

      const res = await axios.post(url, formData, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.status >= 200 && res.status < 300) {
        // Backend returns: { _id, name, email, role, token }
        const { token, ...userData } = res.data || {};

        if (token) localStorage.setItem("token", token);
        // Save the rest of the data (role, name, etc.) as user
        if (userData && Object.keys(userData).length > 0) {
          localStorage.setItem("user", JSON.stringify(userData));
        }

        toast.success("Account created successfully! Redirecting...", {
          position: "top-right",
          autoClose: 1200,
          theme: theme === 'dark' ? "dark" : "colored",
          onClose: () => navigate("/login"),
        });
      }
    } catch (err) {
      console.error("Signup error:", err);
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed";
      toast.error(serverMessage, { theme: theme === 'dark' ? "dark" : "colored" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden px-4 transition-colors duration-300">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 dark:bg-orange-600/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 dark:bg-amber-600/20 rounded-full blur-[100px] animate-pulse delay-1000" />
      </div>

      <button
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group z-20"
      >
        <div className="p-2 rounded-full bg-card border border-border group-hover:border-primary/50 transition-colors shadow-sm">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </div>
        <span className="font-medium">Back to Home</span>
      </button>

      {/* Signup Card */}
      <div className="w-full max-w-md relative z-10">
        <div className="bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent dark:from-white/5 pointer-events-none" />

          <div className="text-center mb-8 relative">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 mb-6 shadow-lg shadow-orange-500/20">
              <img src={logo} alt="MotoNest" className={`w-10 h-10 object-contain ${theme === 'dark' ? 'invert brightness-0' : 'brightness-0'}`} />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Create Account</h1>
            <p className="text-muted-foreground">Join our premium community today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative">
            <div className="space-y-4">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  className="w-full bg-muted/50 border border-border rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>

              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  required
                  className="w-full bg-muted/50 border border-border rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
              </div>

              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create Password"
                  required
                  className="w-full bg-muted/50 border border-border rounded-xl py-3.5 pl-12 pr-12 text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 group cursor-pointer" onClick={() => setAcceptedTerms(!acceptedTerms)}>
              <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${acceptedTerms
                ? "bg-primary border-primary text-primary-foreground"
                : "border-muted-foreground bg-muted group-hover:border-foreground"
                }`}>
                {acceptedTerms && <CheckCircle className="w-3.5 h-3.5" />}
              </div>
              <span className="text-sm text-muted-foreground select-none">
                I agree to the <span className="text-foreground hover:text-primary transition-colors">Terms & Conditions</span>
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center relative">
            <p className="text-muted-foreground">
              Already have an account?{" "}
              <button
                onClick={() => navigate('/login')}
                className="text-foreground font-semibold hover:text-primary transition-colors"
              >
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" theme="colored" />
    </div>
  );
};

export default SignupPage;
