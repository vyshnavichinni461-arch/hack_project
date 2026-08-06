import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import candidateRoutes from './routes/candidateRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { isSupabaseConfigured } from './config/supabase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check & System Status Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'SmartHire DI API',
    version: '1.0.0',
    services: {
      supabase: isSupabaseConfigured ? 'connected' : 'fallback (in-memory mode)',
      gemini_ai: process.env.GEMINI_API_KEY ? 'configured' : 'fallback (synthetic mode)'
    },
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/ai', aiRoutes);

// Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 SmartHire DI Backend Server running on port ${PORT}`);
  console.log(`⚡ Supabase persistence: ${isSupabaseConfigured ? 'ACTIVE' : 'FALLBACK (IN-MEMORY)'}`);
  console.log(`🤖 Gemini AI integration: ${process.env.GEMINI_API_KEY ? 'ACTIVE' : 'SYNTHETIC FALLBACK MODE'}`);
  console.log(`=======================================================`);
});
