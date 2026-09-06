import express from 'express';
import cors from 'cors';
import userRoutes from './services/user/user.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'UP', service: 'Backend API' });
});

app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'UP', service: 'Backend API' });
});

// Mount the user routes
app.use('/api/users', userRoutes);

export default app;
