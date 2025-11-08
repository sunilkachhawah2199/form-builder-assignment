import { Request, Response, NextFunction } from 'express';

/**
 * Custom application error class
 * Used for throwing errors with specific HTTP status codes
 */
export class AppError extends Error {
    public statusCode: number;
    public isOperational: boolean;

    constructor(message: string, statusCode: number = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Global error handler middleware
 * Handles different types of errors and returns appropriate responses
 * @param err - Error object
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 */
export const errorHandler = (
    err: Error | AppError,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    // Handle custom AppError
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            error: err.message
        });
        return;
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        res.status(400).json({
            success: false,
            error: err.message
        });
        return;
    }

    // Mongoose duplicate key error
    if (err.name === 'MongoError' && (err as any).code === 11000) {
        res.status(400).json({
            success: false,
            error: 'Duplicate field value entered'
        });
        return;
    }

    // Mongoose cast error (invalid MongoDB ID)
    if (err.name === 'CastError') {
        res.status(400).json({
            success: false,
            error: 'Invalid ID format'
        });
        return;
    }

    // Default error - log and return generic message
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
};