// src/components/Testimonial/Testimonial.jsx
import React from 'react';
import { Quote, Star, User } from 'lucide-react';
import testimonials from './Testimonialdata';

const Testimonial = () => {
  return (
    <div className="py-20 bg-background relative overflow-hidden transition-colors duration-300">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-orange-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-3 py-1 rounded-full border border-primary/20 bg-primary/10 backdrop-blur-md mb-4">
            <User className="w-4 h-4 text-primary mr-2" />
            <span className="text-primary text-sm font-medium">Customer Stories</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
            Voices of <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Satisfaction</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Hear from our community of premium drivers about their exceptional journeys.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div
              key={t.id || i}
              className="bg-card backdrop-blur-sm p-8 rounded-2xl border border-border hover:border-primary/30 transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white font-bold text-lg mr-4 shadow-lg shadow-orange-500/20">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-foreground font-bold">{t.name}</h4>
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < t.rating ? 'fill-current' : 'text-muted'}`} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative">
                <Quote className="absolute -top-2 -left-2 w-8 h-8 text-muted/20 transform -scale-x-100" />
                <p className="text-muted-foreground text-sm leading-relaxed pl-6 italic">
                  "{t.comment}"
                </p>
              </div>

              <div className="mt-6 pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Rented: <span className="text-primary font-medium">{t.car || "Luxury Vehicle"}</span></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Testimonial;