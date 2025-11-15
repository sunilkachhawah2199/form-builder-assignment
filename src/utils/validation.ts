import { IField, INestedField, FieldType } from '../types/index.ts';

export const validateFieldValue = (
    field: IField | INestedField,
    value: any
): { valid: boolean; error?: string } => {
    // Check required
    if (field.required && (value === undefined || value === null || value === '')) {
        return { valid: false, error: `${field.label} is required` };
    }

    // If not required and empty, skip other validations
    if (!field.required && (value === undefined || value === null || value === '')) {
        return { valid: true };
    }

    // Type-specific validation
    switch (field.type) {
        case FieldType.EMAIL:
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                return { valid: false, error: `${field.label} must be a valid email address` };
            }
            break;

        case FieldType.NUMBER:
            const numValue = Number(value);
            if (isNaN(numValue)) {
                return { valid: false, error: `${field.label} must be a number` };
            }
            if (field.validation?.min !== undefined && numValue < field.validation.min) {
                return { valid: false, error: `${field.label} must be at least ${field.validation.min}` };
            }
            if (field.validation?.max !== undefined && numValue > field.validation.max) {
                return { valid: false, error: `${field.label} must be at most ${field.validation.max}` };
            }
            break;

        case FieldType.TEXT:
        case FieldType.TEXTAREA:
            if (typeof value !== 'string') {
                return { valid: false, error: `${field.label} must be a string` };
            }
            if (field.validation?.min !== undefined && value.length < field.validation.min) {
                return { valid: false, error: `${field.label} must be at least ${field.validation.min} characters` };
            }
            if (field.validation?.max !== undefined && value.length > field.validation.max) {
                return { valid: false, error: `${field.label} must be at most ${field.validation.max} characters` };
            }
            if (field.validation?.regex) {
                try {
                    const regex = new RegExp(field.validation.regex);
                    if (!regex.test(value)) {
                        return {
                            valid: false,
                            error: field.validation.regexMessage || `${field.label} format is invalid`
                        };
                    }
                } catch (e) {
                    console.error('Invalid regex pattern:', field.validation.regex);
                }
            }
            break;

        case FieldType.DATE:
            const date = new Date(value);
            if (isNaN(date.getTime())) {
                return { valid: false, error: `${field.label} must be a valid date` };
            }
            break;

        case FieldType.CHECKBOX:
            if (typeof value !== 'boolean' && !Array.isArray(value)) {
                return { valid: false, error: `${field.label} must be a boolean or array` };
            }
            break;

        case FieldType.RADIO:
        case FieldType.SELECT:
            if (field.options && field.options.length > 0) {
                const validValues = field.options.map(opt =>
                    typeof opt === 'string' ? opt : opt.value
                );
                if (!validValues.includes(value)) {
                    return { valid: false, error: `${field.label} must be one of: ${validValues.join(', ')}` };
                }
            }
            break;
    }

    return { valid: true };
};

export const validateFormSubmission = (
    fields: IField[],
    responses: Record<string, any>
): { valid: boolean; errors: Record<string, string> } => {
    const errors: Record<string, string> = {};

    for (const field of fields) {
        const value = responses[field.name];
        const validation = validateFieldValue(field, value);

        if (!validation.valid && validation.error) {
            errors[field.name] = validation.error;
        }

        // Validate nested fields if applicable (radio/select with nested fields)
        if ((field.type === FieldType.RADIO || field.type === FieldType.SELECT) && field.options) {
            const selectedOption = field.options.find(opt => typeof opt === 'object' && opt.value === value);

            if (selectedOption?.nestedFields && selectedOption.nestedFields.length > 0) {
                for (const nestedField of selectedOption.nestedFields) {
                    const nestedFieldName = `${field.name}_${nestedField.name}`;
                    const nestedValue = responses[nestedFieldName];
                    const nestedValidation = validateFieldValue(nestedField, nestedValue);

                    if (!nestedValidation.valid && nestedValidation.error) {
                        errors[nestedFieldName] = nestedValidation.error;
                    }
                }
            }
        }
    }

    return {
        valid: Object.keys(errors).length === 0,
        errors
    };
};

export const sanitizeInput = (input: any): any => {
    if (typeof input === 'string') {
        // Basic XSS prevention - remove script tags and dangerous attributes
        return input
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
            .trim();
    }

    if (Array.isArray(input)) {
        return input.map(sanitizeInput);
    }

    if (typeof input === 'object' && input !== null) {
        const sanitized: Record<string, any> = {};
        for (const key in input) {
            sanitized[key] = sanitizeInput(input[key]);
        }
        return sanitized;
    }

    return input;
};