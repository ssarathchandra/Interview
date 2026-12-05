import express from 'express';
import cors from 'cors';
import userRoutes from './services/user/user.routes';
import contentRoutes from './services/content/content.routes';
import elearningRoutes from './services/elearning/elearning.routes';
import evaluationRoutes from './services/evaluation/evaluation.routes';
import interviewRoutes from './services/interview/interview.routes';
import { errorHandler } from './middleware/error.middleware';

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoints
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'UP', service: 'Backend API' });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'UP', service: 'Backend API' });
});

// SOA Domain Route Mounting
app.use('/api/users', userRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/elearning', elearningRoutes);
app.use('/api/evaluation', evaluationRoutes);
app.use('/api/interview', interviewRoutes);

// Global error middleware
app.use(errorHandler);

export default app;
