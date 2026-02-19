// verify_restructure.js
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("Verifying imports...");

async function verifyImports() {
    const modules = [
        './controllers/authController.js',
        './services/authService.js',
        './controllers/carController.js',
        './services/carService.js',
        './controllers/bookingController.js',
        './services/bookingService.js',
        './controllers/paymentController.js',
        './services/paymentService.js',
        './routes/authRoutes.js',
        './routes/carRoutes.js',
        './routes/bookingRoutes.js',
        './routes/paymentRoutes.js'
    ];

    for (const mod of modules) {
        try {
            await import(mod);
            console.log(`✅ ${mod} imported`);
        } catch (error) {
            console.error(`❌ Failed to import ${mod}:`, error);
            process.exit(1);
        }
    }

    console.log("🎉 All modules imported successfully! Syntax check passed.");
    process.exit(0);
}

verifyImports();
