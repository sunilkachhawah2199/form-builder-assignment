import { Router } from 'express';
import adminRoutes from './adminRoutes.ts';
import publicRoutes from './publicRoutes.ts';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Form Builder API is running',
        timestamp: new Date().toISOString()
    });
});

// Mount routes
router.use('/admin', adminRoutes);
router.use('/public', publicRoutes);

export default router;