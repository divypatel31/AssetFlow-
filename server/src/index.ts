// server/src/index.ts
import 'dotenv/config';

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import our new route
import authRoutes from './modules/auth/auth.routes';
import assetRoutes from './modules/assets/asset.routes';
import allocationRoutes from './modules/allocations/allocation.routes';
import transferRoutes from './modules/transfers/transfer.routes';
import bookingRoutes from './modules/bookings/booking.routes';
import maintenanceRoutes from './modules/maintenance/maintenance.routes';
import auditRoutes from './modules/audit/audit.routes';
import orgRoutes from './modules/org/org.routes';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Mount the authentication routes
app.use('/api/auth', authRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/audits', auditRoutes);
app.use('/api/org', orgRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'AssetFlow API is running optimally' });
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});