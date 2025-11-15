import { Router } from 'express';
import {
    getPublicForms,
    getPublicFormById,
    submitForm
} from '../controllers/submissionController.ts';
import { submitFormValidation, mongoIdValidation } from '../middlewares/validator.ts';

const router = Router();

// Public form routes
router.get('/forms', getPublicForms);

// get form by id
router.get('/forms/:id', mongoIdValidation, getPublicFormById);

// Form submission route with stricter rate limiting
router.post('/forms/:id/submit', submitFormValidation, submitForm);

export default router;