import { Request, Response, NextFunction } from 'express';
import { validationResult, body, param } from 'express-validator';
import { FieldType } from '../types/index.js';

export const validate = (req: Request, res: Response, next: NextFunction): void => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            error: 'Validation failed',
            errors: errors.array()
        });
        return;
    }

    next();
};

// Validation rules for creating a form
export const createFormValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),

    body('fields')
        .isArray({ min: 1 })
        .withMessage('At least one field is required'),

    body('fields.*.label')
        .trim()
        .notEmpty()
        .withMessage('Field label is required'),

    body('fields.*.type')
        .isIn(Object.values(FieldType))
        .withMessage('Invalid field type'),

    body('fields.*.name')
        .trim()
        .notEmpty()
        .withMessage('Field name is required')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Field name must contain only letters, numbers, and underscores'),

    body('fields.*.required')
        .optional()
        .isBoolean()
        .withMessage('Required must be a boolean'),

    body('fields.*.order')
        .isInt({ min: 0 })
        .withMessage('Order must be a non-negative integer'),

    validate
];

// Validation rules for updating a form
export const updateFormValidation = [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage('Title must be between 3 and 200 characters'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage('Description must not exceed 1000 characters'),

    body('isActive')
        .optional()
        .isBoolean()
        .withMessage('isActive must be a boolean'),

    validate
];

// Validation rules for adding a field
export const addFieldValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid form ID'),

    body('label')
        .trim()
        .notEmpty()
        .withMessage('Field label is required'),

    body('type')
        .isIn(Object.values(FieldType))
        .withMessage('Invalid field type'),

    body('name')
        .trim()
        .notEmpty()
        .withMessage('Field name is required')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Field name must contain only letters, numbers, and underscores'),

    body('required')
        .optional()
        .isBoolean()
        .withMessage('Required must be a boolean'),

    body('order')
        .isInt({ min: 0 })
        .withMessage('Order must be a non-negative integer'),

    validate
];

// Validation rules for form submission
export const submitFormValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid form ID'),

    body('responses')
        .isObject()
        .withMessage('Responses must be an object'),

    validate
];

// Validation for MongoDB ID parameters
export const mongoIdValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid ID format'),

    validate
];

