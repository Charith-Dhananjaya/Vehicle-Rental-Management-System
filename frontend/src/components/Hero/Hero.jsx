import React from 'react';
import { Link } from 'react-router-dom';
import { Car } from 'lucide-react';
import heroImg from '../../assets/hero.png';
import lightHeroImg from '../../assets/C9.png';
import { useTheme } from '../../context/ThemeContext';

const Hero = () => {
    const { theme } = useTheme();

    return (
        <div className="relative min-h-screen bg-background flex items-center justify-center overflow-hidden pt-20 transition-colors duration-300">
            {/* Background Gradients */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/20 blur-3xl opacity-30 animate-pulse" />
                <div className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full bg-orange-500/20 blur-3xl opacity-30" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                {/* Left Content */}
                <div className="text-center lg:text-left space-y-8">
                    <div className="inline-flex items-center px-4 py-2 rounded-full border border-primary/20 bg-primary/10 backdrop-blur-md">
                        <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-ping"></span>
                        <span className="text-sm font-medium text-primary">Premium Fleet Available</span>
                    </div>

                    <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-foreground leading-tight">
                        Drive the <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Future</span> Today
                    </h1>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0">
                        Experience the thrill of the road with our curated collection of luxury and sports cars. Instant booking, zero hassle.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                        <Link
                            to="/cars"
                            className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-primary/25 transform hover:-translate-y-1 transition-all duration-300 flex items-center"
                        >
                            <Car className="w-5 h-5 mr-2" />
                            Browse Fleet
                        </Link>
                        <Link
                            to="/contact"
                            className="px-8 py-4 rounded-xl border border-border bg-card text-card-foreground font-medium text-lg hover:bg-muted transition-all duration-300"
                        >
                            Contact Us
                        </Link>
                    </div>

                    <div className="pt-8 flex items-center justify-center lg:justify-start gap-8 text-muted-foreground font-medium">
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-primary" />
                            <span>24/7 Support</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-primary" />
                            <span>Verified Cars</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-primary" />
                            <span>Best Price Guarantee</span>
                        </div>
                    </div>
                </div>

                {/* Right Image */}
                <div className="relative hidden lg:block">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-full blur-3xl opacity-20 transform scale-90" />
                    <img
                        src={theme === 'dark' ? heroImg : lightHeroImg}
                        alt="Luxury Car"
                        className="relative z-10 w-full h-auto object-contain transform hover:scale-105 transition-transform duration-700 ease-out drop-shadow-2xl"
                    />
                    {/* Glass Card Overlay */}
                    <div className="absolute -bottom-10 -left-10 z-20 glass-card p-6 rounded-2xl border border-white/20 dark:border-white/10 shadow-xl backdrop-blur-xl max-w-xs animate-bounce-slow hidden xl:block">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-orange-500/30">
                                A+
                            </div>
                            <div>
                                <p className="text-foreground font-bold">Top Rated Service</p>
                                <p className="text-primary text-sm">4.9/5 from 2k+ reviews</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hero;
