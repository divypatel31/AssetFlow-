// server/src/index.ts

// 1. MUST BE THE ABSOLUTE FIRST LINES BEFORE ANY OTHER IMPORTS
import dotenv from 'dotenv';
dotenv.config();

// 2. NOW we can safely import everything else
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

// ==========================================
// Import Routes
// ==========================================
import authRoutes from './modules/auth/auth.routes';
import orgRoutes from './modules/org/org.routes';
import assetRoutes from './modules/assets/asset.routes';
import allocationRoutes from './modules/allocations/allocation.routes';
import transferRoutes from './modules/transfers/transfer.routes';
import bookingRoutes from './modules/bookings/booking.routes';
import maintenanceRoutes from './modules/maintenance/maintenance.routes';
import auditRoutes from './modules/audit/audit.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes'; 

const app: Express = express();
const port = process.env.PORT || 5000;

// ==========================================
// Global Middleware
// ==========================================
// 🚨 FIX: Replaced default cors() with strict credentials config
app.use(cors({
  origin: 'http://localhost:5173', // Must match your frontend URL exactly
  credentials: true,               // Allows the httpOnly cookie to be accepted
}));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// ==========================================
// API Routes
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/org', orgRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/audits', auditRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ==========================================
// Health Check
// ==========================================
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'AssetFlow API is running optimally' });
});

// ==========================================
// Server Initialization
// ==========================================
app.listen(port, () => {
  console.log(`🚀 [server]: Server is running at http://localhost:${port}`);
});