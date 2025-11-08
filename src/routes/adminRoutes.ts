import { Router } from 'express';
import {
    createForm,
    getAllForms,
    updateForm,
    deleteForm,
    addField,
    getFormById,
    updateField,
    deleteField,
    reorderFields
} from '../controllers/formController.js';
import {
    getAllSubmissions,
} from '../controllers/submissionController.js';
import { adminAuth } from '../middlewares/auth.js';
import {
    createFormValidation,
    updateFormValidation,
    addFieldValidation,
    mongoIdValidation
} from '../middlewares/validator.js';

const router = Router();

// Lightweight Admin UI (served without auth) at /api/admin/
router.get('/', (_req, res) => {
    res.redirect('/admin.html');
});

// Apply admin authentication and rate limiting to all admin routes
router.use(adminAuth);

// Form management routes
router.post('/forms', createFormValidation, createForm);
router.get('/forms', getAllForms);
router.get('/forms/:id', mongoIdValidation, getFormById);
router.put('/forms/:id', mongoIdValidation, updateFormValidation, updateForm);
router.delete('/forms/:id', mongoIdValidation, deleteForm);

// Field management routes
router.post('/forms/:id/fields', addFieldValidation, addField);
router.put('/forms/:id/fields/:fieldId', updateField);
router.delete('/forms/:id/fields/:fieldId', deleteField);
router.post('/forms/:id/fields/reorder', reorderFields);

// Submission management routes
router.get('/submissions', getAllSubmissions);

export default router;