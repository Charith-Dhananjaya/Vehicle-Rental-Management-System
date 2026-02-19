// src/components/Footer/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Youtube, MapPin, Phone, Mail, ArrowRight } from 'lucide-react';
import logo from '../../assets/logocar.png';
import { useTheme } from '../../context/ThemeContext';

const Footer = () => {
  const { theme } = useTheme();

  return (
    <footer className="bg-muted text-muted-foreground border-t border-border pt-20 pb-10 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Section */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center space-x-2 group">
              <img
                src={logo}
                alt="MotoNest"
                className={`h-8 w-auto object-contain transition-all ${theme === 'dark' ? 'invert brightness-0' : 'brightness-0'}`}
              />
              <span className="text-2xl font-bold font-[pacifico] text-foreground">MotoNest</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Elevating your journey with our premium fleet of luxury and sports vehicles. Experience the art of driving.
            </p>
            <div className="flex space-x-4">
              {[Facebook, Twitter, Instagram, Linkedin, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all duration-300 shadow-sm">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-foreground font-bold text-lg mb-6">Quick Links</h3>
            <ul className="space-y-4">
              {[
                { label: 'Home', path: '/' },
                { label: 'Our Fleet', path: '/cars' },
                { label: 'Contact Us', path: '/contact' },
                { label: 'Terms of Service', path: '#' },
              ].map((link, i) => (
                <li key={i}>
                  <Link to={link.path} className="text-muted-foreground hover:text-primary transition-colors flex items-center group">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-foreground font-bold text-lg mb-6">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start text-muted-foreground">
                <MapPin className="w-5 h-5 text-primary mr-3 mt-1 shrink-0" />
                <span>123 Premium Drive, Luxury Lane,<br />Beverly Hills, CA 90210</span>
              </li>
              <li className="flex items-center text-muted-foreground">
                <Phone className="w-5 h-5 text-primary mr-3 shrink-0" />
                <span>+1 (888) 123-4567</span>
              </li>
              <li className="flex items-center text-muted-foreground">
                <Mail className="w-5 h-5 text-primary mr-3 shrink-0" />
                <span>concierge@motonest.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-foreground font-bold text-lg mb-6">Newsletter</h3>
            <p className="text-muted-foreground text-sm mb-4">Subscribe for exclusive offers and new fleet additions.</p>
            <form className="flex flex-col space-y-3">
              <input
                type="email"
                placeholder="Your email address"
                className="bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder-muted-foreground shadow-sm"
              />
              <button type="submit" className="bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold py-3 rounded-xl hover:from-orange-500 hover:to-amber-500 transition-all flex items-center justify-center shadow-lg shadow-orange-500/20">
                Subscribe
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} MotoNest. All rights reserved.
          </p>
          <p className="text-muted-foreground text-sm mt-2 md:mt-0">
            Designed with <span className="text-destructive">♥</span> for premium experiences.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;