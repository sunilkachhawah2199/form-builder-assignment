import { Request, Response } from 'express';
import { Form } from '../models/Form.ts';
import { Submission } from '../models/Submission.ts';
import { AppError } from '../utils/errorHandler.ts';
import { validateFormSubmission, sanitizeInput } from '../utils/validation.ts';
import { logError } from '../config/logger.ts';

// Public Controllers

//  Get all active forms (public endpoint)
//  Returns only basic form information (id, title, description)
export const getPublicForms = async (
    _req: Request,
    res: Response
): Promise<void> => {
    try {
        const forms = await Form.find({ isActive: true })
            .select('_id title description')
            .sort({ createdAt: -1 });

        console.log(`[${new Date().toISOString()}] Public forms retrieved:`, {
            count: forms.length
        });

        res.status(200).json({
            success: true,
            count: forms.length,
            data: forms
        });
    } catch (error: any) {
        logError('getPublicForms', error);
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to retrieve forms'
        });
    }
};

//  Get a single active form by ID with full field definitions
export const getPublicFormById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const form = await Form.findOne({ _id: id, isActive: true });

        if (!form) {
            const error = new AppError('Form not found or not available', 404);
            logError('getPublicFormById', error, { formId: id });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.log(`[${new Date().toISOString()}] Public form retrieved:`, {
            formId: form._id,
            title: form.title
        });

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('getPublicFormById', error, { formId: req.params.id });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to retrieve form'
        });
    }
};

//  Submit form responses (public endpoint)
//  Validates responses against form field definitions
export const submitForm = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const { responses } = req.body;

        if (!responses || typeof responses !== 'object') {
            const error = new AppError('Responses object is required', 400);
            logError('submitForm', error, { formId: id, body: req.body });
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Get form
        const form = await Form.findOne({ _id: id, isActive: true });

        if (!form) {
            const error = new AppError('Form not found or not available', 404);
            logError('submitForm', error, { formId: id });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Sanitize responses
        const sanitizedResponses = sanitizeInput(responses);

        // Validate responses
        const validation = validateFormSubmission(form.fields, sanitizedResponses);

        if (!validation.valid) {
            console.error(`[${new Date().toISOString()}] Form validation failed:`, {
                formId: id,
                errors: validation.errors
            });
            res.status(400).json({
                success: false,
                error: 'Validation failed',
                errors: validation.errors
            });
            return;
        }

        // Get IP address
        const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
            req.socket.remoteAddress;

        // Create submission
        const submission = await Submission.create({
            formId: id,
            responses: sanitizedResponses,
            ipAddress,
            submittedAt: new Date()
        });

        console.log(`[${new Date().toISOString()}] Form submitted successfully:`, {
            formId: id,
            submissionId: submission._id,
            ipAddress
        });

        res.status(201).json({
            success: true,
            message: 'Form submitted successfully',
            data: {
                submissionId: submission._id
            }
        });
    } catch (error: any) {
        logError('submitForm', error, { formId: req.params.id, body: req.body });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to submit form'
        });
    }
};

// Get all submissions across all forms (admin only)
export const getAllSubmissions = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { page = 1, limit = 50, formId } = req.query;

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        const filter: any = {};
        if (formId) {
            filter.formId = formId;
        }

        const [submissions, total] = await Promise.all([
            Submission.find(filter)
                .sort({ submittedAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .populate('formId', 'title'),
            Submission.countDocuments(filter)
        ]);

        console.log(`[${new Date().toISOString()}] Submissions retrieved:`, {
            count: submissions.length,
            total,
            page: pageNum,
            filter
        });

        res.status(200).json({
            success: true,
            data: submissions,
            pagination: {
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum
            }
        });
    } catch (error: any) {
        logError('getAllSubmissions', error, { query: req.query });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to retrieve submissions'
        });
    }
};