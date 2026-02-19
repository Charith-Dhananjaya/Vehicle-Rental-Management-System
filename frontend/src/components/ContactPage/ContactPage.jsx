// src/components/ContactPage/ContactPage.jsx
import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Car,
  MessageSquare,
  Sparkles,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Calendar
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useTheme } from '../../context/ThemeContext';

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', carType: '', message: '' });
  const [activeField, setActiveField] = useState(null);
  const [sending, setSending] = useState(false);
  const { theme } = useTheme();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSending(true);

    setTimeout(() => {
      const whatsappMessage =
        `*New Inquiry from MotoNest Website*%0A%0A` +
        `*Name:* ${formData.name}%0A` +
        `*Email:* ${formData.email}%0A` +
        `*Phone:* ${formData.phone}%0A` +
        `*Interest:* ${formData.carType}%0A` +
        `*Message:* ${formData.message}`;

      window.open(`https://wa.me/+918299431275?text=${whatsappMessage}`, '_blank');

      toast.success("Redirecting to WhatsApp!", {
        theme: theme === 'dark' ? "dark" : "colored"
      });
      setFormData({ name: '', email: '', phone: '', carType: '', message: '' });
      setSending(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden pt-24 pb-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <ToastContainer position="bottom-right" theme={theme === 'dark' ? "dark" : "colored"} />

      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-orange-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-amber-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" /> 24/7 Premium Support
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-6 tracking-tight">
            Let's Start Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Journey</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Have questions about our premium fleet or need a custom rental package?
            Our team is ready to assist you with white-glove service.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Contact Info Card */}
          <div className="bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl relative overflow-hidden group hover:border-primary/30 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-[60px] rounded-full" />

            <h2 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <MapPin />
              </div>
              Visit Our Headquarters
            </h2>

            <div className="space-y-6">
              {[
                { icon: MessageCircle, label: 'WhatsApp', value: '+91 82994 31275', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20' },
                { icon: Mail, label: 'Email', value: 'contact@motonest.com', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                { icon: Clock, label: 'Hours', value: 'Mon-Sun: 24 Hours', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
              ].map((item, idx) => (
                <div key={idx} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${item.bg} ${item.border}`}>
                  <item.icon className={`w-6 h-6 ${item.color}`} />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                    <p className="text-foreground font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-xl p-6 border border-orange-500/20 relative overflow-hidden">
              <div className="relative z-10 flex items-start gap-4">
                <Calendar className="w-8 h-8 text-primary shrink-0" />
                <div>
                  <h3 className="text-foreground font-bold text-lg mb-1">Weekly Special</h3>
                  <p className="text-muted-foreground text-sm">
                    Book any luxury sedan for 3+ days and receive a complimentary chauffeur service for one day.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Send />
                </div>
                Send Inquiry
              </h2>
              <p className="text-muted-foreground">Fill out the form below and we'll respond within 2 hours.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground ml-1">Your Name</label>
                  <div className={`relative group transition-all duration-300 ${activeField === 'name' ? 'scale-[1.02]' : ''}`}>
                    <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${activeField === 'name' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onFocus={() => setActiveField('name')}
                      onBlur={() => setActiveField(null)}
                      placeholder="John Doe"
                      required
                      className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 transition-all ${activeField === 'name' ? 'border-primary/50 ring-primary/50' : 'border-border'}`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground ml-1">Phone Number</label>
                  <div className={`relative group transition-all duration-300 ${activeField === 'phone' ? 'scale-[1.02]' : ''}`}>
                    <Phone className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${activeField === 'phone' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      onFocus={() => setActiveField('phone')}
                      onBlur={() => setActiveField(null)}
                      placeholder="+91 98765 43210"
                      required
                      className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 transition-all ${activeField === 'phone' ? 'border-primary/50 ring-primary/50' : 'border-border'}`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground ml-1">Email Address</label>
                <div className={`relative group transition-all duration-300 ${activeField === 'email' ? 'scale-[1.01]' : ''}`}>
                  <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${activeField === 'email' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setActiveField('email')}
                    onBlur={() => setActiveField(null)}
                    placeholder="john@example.com"
                    required
                    className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 transition-all ${activeField === 'email' ? 'border-primary/50 ring-primary/50' : 'border-border'}`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground ml-1">Interested Vehicle Type</label>
                <div className={`relative group transition-all duration-300 ${activeField === 'carType' ? 'scale-[1.01]' : ''}`}>
                  <Car className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${activeField === 'carType' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <select
                    name="carType"
                    value={formData.carType}
                    onChange={handleChange}
                    onFocus={() => setActiveField('carType')}
                    onBlur={() => setActiveField(null)}
                    required
                    className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 transition-all appearance-none cursor-pointer ${activeField === 'carType' ? 'border-primary/50 ring-primary/50' : 'border-border'}`}
                  >
                    <option value="" className="bg-background text-muted-foreground">Select Car Type</option>
                    {['Economy', 'SUV', 'Luxury', 'Van', 'Sports Car', 'Convertible'].map((opt) => (
                      <option key={opt} value={opt} className="bg-background text-foreground">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground ml-1">Message</label>
                <div className={`relative group transition-all duration-300 ${activeField === 'message' ? 'scale-[1.01]' : ''}`}>
                  <MessageSquare className={`absolute left-4 top-4 w-5 h-5 transition-colors ${activeField === 'message' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    onFocus={() => setActiveField('message')}
                    onBlur={() => setActiveField(null)}
                    placeholder="Tell us about your rental needs, dates, and any special requests..."
                    required
                    rows="4"
                    className={`w-full bg-muted/50 border rounded-xl py-3 pl-12 pr-4 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 transition-all ${activeField === 'message' ? 'border-primary/50 ring-primary/50' : 'border-border'}`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <>Processing...</>
                ) : (
                  <>
                    Send via WhatsApp <MessageCircle className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;