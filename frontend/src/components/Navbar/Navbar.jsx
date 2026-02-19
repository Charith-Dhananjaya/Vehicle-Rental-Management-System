// src/components/Navbar/Navbar.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Home, Car, Phone, CalendarCheck, User, LogOut, ChevronRight, Zap, Sun, Moon } from "lucide-react";
import logo from "../../assets/logocar.png";
import axios from "axios";
import { useTheme } from "../../context/ThemeContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const buttonRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setIsLoggedIn(!!token);
    setUserRole(user?.role || null);
  }, [location]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (
        isOpen &&
        menuRef.current &&
        buttonRef.current &&
        !menuRef.current.contains(e.target) &&
        !buttonRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [isOpen]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        await axios.post("http://localhost:5000/api/auth/logout", {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (e) {
      console.error("Logout failed", e);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    navigate("/", { replace: true });
  };

  const navLinks = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/cars", icon: Car, label: "Fleet" },
    { path: "/bookings", icon: CalendarCheck, label: "Bookings" },
    { path: "/contact", icon: Phone, label: "Contact" },
  ];

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? "py-2" : "py-4 md:py-6"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`
            relative rounded-2xl transition-all duration-300 border
            ${scrolled
            ? "bg-background/80 backdrop-blur-xl border-border shadow-lg"
            : "bg-transparent border-transparent shadow-none"
          }
        `}>
          <div className="px-4 md:px-6 py-3 flex items-center justify-between">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-md rounded-full group-hover:bg-primary/30 transition-all" />
                <img
                  src={logo}
                  alt="MotoNest"
                  className={`h-10 w-auto relative z-10 object-contain transition-transform group-hover:scale-105 ${theme === 'dark' ? 'invert brightness-0' : 'brightness-0'}`}
                />
              </div>
              <span className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
                Moto<span className="text-primary">Nest</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1 bg-background/50 backdrop-blur-md rounded-full p-1 border border-border shadow-inner">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`
                                    flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                                    ${isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }
                                `}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`} />
                    {link.label}
                  </Link>
                );
              })}
              {userRole === 'admin' && (
                <Link
                  to="/admin/add-car"
                  className={`
                                    flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                                    ${location.pathname.startsWith('/admin')
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    }
                                `}
                >
                  <Zap className={`w-4 h-4 ${location.pathname.startsWith('/admin') ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"}`} />
                  Dashboard
                </Link>
              )}
            </div>

            {/* Auth, Theme & Mobile Toggle */}
            <div className="flex items-center gap-4">

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-muted text-muted-foreground hover:text-primary transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <div className="hidden lg:block">
                {isLoggedIn ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-muted hover:bg-muted/80 text-foreground border border-border transition-all text-sm font-medium hover:border-destructive/30 group"
                  >
                    <LogOut className="w-4 h-4 text-muted-foreground group-hover:text-destructive transition-colors" />
                    <span>Logout</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all text-sm group"
                  >
                    <User className="w-4 h-4" />
                    <span>Login</span>
                    <ChevronRight className="w-3 h-3 opacity-50 group-hover:translate-x-1 transition-transform" />
                  </Link>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2.5 rounded-xl bg-muted text-foreground hover:bg-muted/80 transition-colors border border-border"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div
        ref={menuRef}
        className={`
            fixed inset-x-4 top-24 z-40 md:hidden transition-all duration-300 ease-out origin-top
            ${isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 -translate-y-4 pointer-events-none"}
        `}
      >
        <div className="bg-background/95 backdrop-blur-xl border border-border rounded-3xl shadow-2xl overflow-hidden p-4 space-y-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`
                            flex items-center gap-4 p-4 rounded-xl transition-all
                            ${isActive
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }
                        `}
              >
                <div className={`p-2 rounded-lg ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-lg">{link.label}</span>
                {isActive && <Zap className="w-4 h-4 ml-auto text-primary" />}
              </Link>
            );
          })}

          <div className="h-px bg-border my-2" />

          {userRole === 'admin' && (
            <Link
              to="/admin/add-car"
              onClick={() => setIsOpen(false)}
              className={`
                            flex items-center gap-4 p-4 rounded-xl transition-all
                            ${location.pathname.startsWith('/admin')
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }
                        `}
            >
              <div className={`p-2 rounded-lg ${location.pathname.startsWith('/admin') ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                <Zap className="w-5 h-5" />
              </div>
              <span className="font-medium text-lg">Dashboard</span>
            </Link>
          )}

          <div className="h-px bg-border my-2" />

          {isLoggedIn ? (
            <button
              onClick={() => { setIsOpen(false); handleLogout(); }}
              className="w-full flex items-center gap-4 p-4 rounded-xl text-destructive hover:bg-destructive/10 transition-colors"
            >
              <div className="p-2 rounded-lg bg-destructive/10">
                <LogOut className="w-5 h-5" />
              </div>
              <span className="font-medium text-lg">Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-4 p-4 rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"
            >
              <div className="p-2 rounded-lg bg-white/20">
                <User className="w-5 h-5" />
              </div>
              <span className="font-medium text-lg">Login to Account</span>
              <ChevronRight className="w-5 h-5 ml-auto" />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
