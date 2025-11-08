import { Request, Response } from 'express';
import { Form } from '../models/index.js';
import { AppError } from '../utils/errorHandler.js';
import { sanitizeInput } from '../utils/validation.js';
import { IField } from '../types/index.js';
import { logError } from '../config/logger.js';

// Create a new form with fields
export const createForm = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { title, description, fields, isActive } = req.body;

        if (!title || !fields || !Array.isArray(fields)) {
            const error = new AppError('Title and fields array are required', 400);
            logError('createForm', error, { body: req.body });
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Sanitize inputs
        const sanitizedData = {
            title: sanitizeInput(title),
            description: description ? sanitizeInput(description) : undefined,
            fields: sanitizeInput(fields),
            isActive: isActive !== undefined ? isActive : true
        };

        const form = await Form.create(sanitizedData);

        console.log(`[${new Date().toISOString()}] Form created successfully:`, {
            formId: form._id,
            title: form.title
        });

        res.status(201).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('createForm', error, { body: req.body });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to create form'
        });
    }
};

// Get all forms with optional filtering
export const getAllForms = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { isActive } = req.query;

        const filter: any = {};
        if (isActive !== undefined) {
            filter.isActive = isActive === 'true';
        }

        const forms = await Form.find(filter).sort({ createdAt: -1 });

        console.log(`[${new Date().toISOString()}] Retrieved forms:`, {
            count: forms.length,
            filter
        });

        res.status(200).json({
            success: true,
            count: forms.length,
            data: forms
        });
    } catch (error: any) {
        logError('getAllForms', error, { query: req.query });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to retrieve forms'
        });
    }
};

// get form with id
export const getFormById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const form = await Form.findById(id);

        if (!form) {
            throw new AppError('Form not found', 404);
        }

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('getFormWithId', error, { query: req.query });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || `Failed to retrieve form with id: ${req.params}`
        });
    }
};

// Update an existing form
export const updateForm = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Sanitize inputs
        const sanitizedUpdates = sanitizeInput(updates);

        const form = await Form.findByIdAndUpdate(
            id,
            sanitizedUpdates,
            { new: true, runValidators: true }
        );

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('updateForm', error, { formId: id, updates });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.log(`[${new Date().toISOString()}] Form updated:`, {
            formId: form._id,
            title: form.title,
            updatedFields: Object.keys(updates)
        });

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('updateForm', error, { formId: req.params.id, updates: req.body });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to update form'
        });
    }
};

// Delete a form by ID
export const deleteForm = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const form = await Form.findByIdAndDelete(id);

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('deleteForm', error, { formId: id });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.log(`[${new Date().toISOString()}] Form deleted:`, {
            formId: form._id,
            title: form.title
        });

        res.status(200).json({
            success: true,
            message: 'Form deleted successfully'
        });
    } catch (error: any) {
        logError('deleteForm', error, { formId: req.params.id });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to delete form'
        });
    }
};

// Add a new field to an existing form
export const addField = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const fieldData: IField = req.body;

        if (!fieldData.label || !fieldData.type || !fieldData.name) {
            const error = new AppError('Field label, type, and name are required', 400);
            logError('addField', error, { formId: id, fieldData });
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        const form = await Form.findById(id);

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('addField', error, { formId: id });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Check for duplicate field name
        const existingField = form.fields.find(f => f.name === fieldData.name);
        if (existingField) {
            const error = new AppError('Field name must be unique within the form', 400);
            logError('addField', error, { formId: id, fieldName: fieldData.name });
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Set order if not provided
        if (fieldData.order === undefined) {
            fieldData.order = form.fields.length;
        }

        form.fields.push(sanitizeInput(fieldData));
        await form.save();

        console.log(`[${new Date().toISOString()}] Field added to form:`, {
            formId: form._id,
            fieldName: fieldData.name,
            fieldType: fieldData.type
        });

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('addField', error, { formId: req.params.id, fieldData: req.body });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to add field'
        });
    }
};

// Update an existing field in a form
export const updateField = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, fieldId } = req.params;
        const updates = req.body;

        const form = await Form.findById(id);

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('updateField', error, { formId: id, fieldId });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        const fieldIndex = form.fields.findIndex(f => f._id?.toString() === fieldId);

        if (fieldIndex === -1) {
            const error = new AppError('Field not found', 404);
            logError('updateField', error, { formId: id, fieldId });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Check for duplicate name if name is being updated
        if (updates.name && updates.name !== form.fields[fieldIndex].name) {
            const duplicateName = form.fields.find(
                (f, idx) => idx !== fieldIndex && f.name === updates.name
            );
            if (duplicateName) {
                const error = new AppError('Field name must be unique within the form', 400);
                logError('updateField', error, { formId: id, fieldId, duplicateName: updates.name });
                res.status(400).json({
                    success: false,
                    message: error.message
                });
                return;
            }
        }

        // Update field
        form.fields[fieldIndex] = {
            ...form.fields[fieldIndex],
            ...sanitizeInput(updates)
        };

        await form.save();

        console.log(`[${new Date().toISOString()}] Field updated:`, {
            formId: form._id,
            fieldId,
            updatedFields: Object.keys(updates)
        });

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('updateField', error, { formId: req.params.id, fieldId: req.params.fieldId, updates: req.body });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to update field'
        });
    }
};

// Delete a field from a form
export const deleteField = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, fieldId } = req.params;

        const form = await Form.findById(id);

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('deleteField', error, { formId: id, fieldId });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        const fieldIndex = form.fields.findIndex(f => f._id?.toString() === fieldId);

        if (fieldIndex === -1) {
            const error = new AppError('Field not found', 404);
            logError('deleteField', error, { formId: id, fieldId });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        const deletedFieldName = form.fields[fieldIndex].name;
        form.fields.splice(fieldIndex, 1);
        await form.save();

        console.log(`[${new Date().toISOString()}] Field deleted from form:`, {
            formId: form._id,
            fieldId,
            fieldName: deletedFieldName
        });

        res.status(200).json({
            success: true,
            message: 'Field deleted successfully',
            data: form
        });
    } catch (error: any) {
        logError('deleteField', error, { formId: req.params.id, fieldId: req.params.fieldId });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to delete field'
        });
    }
};

// Reorder fields in a form
export const reorderFields = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const { fieldOrders } = req.body; // Array of { fieldId, order }

        if (!Array.isArray(fieldOrders)) {
            const error = new AppError('fieldOrders must be an array', 400);
            logError('reorderFields', error, { formId: id, fieldOrders });
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }

        const form = await Form.findById(id);

        if (!form) {
            const error = new AppError('Form not found', 404);
            logError('reorderFields', error, { formId: id });
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        // Update order for each field
        fieldOrders.forEach(({ fieldId, order }) => {
            const field = form.fields.find(f => f._id?.toString() === fieldId);
            if (field) {
                field.order = order;
            }
        });

        // Sort fields by order
        form.fields.sort((a, b) => a.order - b.order);

        await form.save();

        console.log(`[${new Date().toISOString()}] Fields reordered:`, {
            formId: form._id,
            fieldCount: fieldOrders.length
        });

        res.status(200).json({
            success: true,
            data: form
        });
    } catch (error: any) {
        logError('reorderFields', error, { formId: req.params.id, fieldOrders: req.body.fieldOrders });
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || 'Failed to reorder fields'
        });
    }
};