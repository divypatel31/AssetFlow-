// server/src/index.ts
import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import our new route
import authRoutes from './modules/auth/auth.routes';
import assetRoutes from './modules/assets/asset.routes';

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

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'AssetFlow API is running optimally' });
});

app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});