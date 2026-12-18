import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db/connect.js';
import authRouter from './routes/auth.routes.js';
import visitsRouter from './routes/visits.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'asha-voice-intake-server' });
});

app.use('/api/auth', authRouter);
app.use('/api/visits', visitsRouter);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Centralized error handler
app.use((err: Error & { status?: number }, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Without a DB connection nothing in this app can work, so the server
// doesn't start listening until Mongo is actually reachable.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
